import type { AdzunaJob, ScoredJob, ScoringProfile } from "@/agent/types";
import { extractJsonFromResponse } from "@/lib/ai";
import OpenAI from "openai";

// Lazy singleton — same pattern as lib/ai.ts
let _aiClient: OpenAI | null = null;

function getAiClient(): OpenAI {
  if (!_aiClient) {
    const apiKey =
      process.env.AI_API_KEY ||
      process.env.AI_API_AI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      "";
    const baseURL =
      process.env.AI_BASE_URL ||
      "https://generativelanguage.googleapis.com/v1beta/openai/";

    if (!apiKey) {
      throw new Error(
        "AI API key is not set. Add AI_API_KEY to your .env.local file.",
      );
    }
    _aiClient = new OpenAI({ baseURL, apiKey });
  }
  return _aiClient;
}

function getModel(): string {
  const model = process.env.AI_MODEL?.trim();
  if (
    !model ||
    model === "gemini-2.0-flash" ||
    model === "gemini-2.5-pro" ||
    model.includes("big-pickle")
  ) {
    return "gemini-flash-latest";
  }
  return model;
}

function getFallbackModel(): string {
  const fallback = process.env.AI_FALLBACK_MODEL?.trim();
  if (
    !fallback ||
    fallback === "gemini-2.0-flash-lite" ||
    fallback.includes("big-pickle")
  ) {
    return "gemini-2.5-flash-lite";
  }
  return fallback;
}

const SYSTEM_PROMPT = `You are an expert job matching assistant.
You will receive a job description snippet and a candidate profile.
Score how well this job matches the candidate on a scale of 0 to 100.

Rules:
- Base the score on skills overlap, experience level alignment, job title relevance, and industry fit.
- Be honest: a 90+ score means near-perfect alignment. A 50 means marginal.
- matchedSkills: list only skills the candidate HAS that the job requires or benefits from.
- missingSkills: list only skills the job clearly requires that the candidate LACKS.
- matchReason: one paragraph (2-3 sentences) explaining the score. Be specific to this candidate and this job.
- Do NOT invent skills the candidate has or the job requires.

Return ONLY valid JSON matching this shape:
{
  "matchScore": number,
  "matchReason": string,
  "matchedSkills": string[],
  "missingSkills": string[]
}`;

function buildUserPrompt(
  job: AdzunaJob,
  profile: ScoringProfile,
): string {
  return `JOB POSTING:
Title: ${job.title}
Company: ${job.company.display_name}
Location: ${job.location.display_name}
Description: ${job.description}

CANDIDATE PROFILE:
Current title: ${profile.current_title || "Not specified"}
Experience level: ${profile.experience_level || "Not specified"}
Years of experience: ${profile.years_experience ?? "Not specified"}
Skills: ${profile.skills.length > 0 ? profile.skills.join(", ") : "None listed"}
Industries: ${profile.industries.length > 0 ? profile.industries.join(", ") : "None listed"}
Seeking roles: ${profile.job_titles_seeking.length > 0 ? profile.job_titles_seeking.join(", ") : "Not specified"}
Work history: ${
    profile.work_experience.length > 0
      ? profile.work_experience
          .map(
            (exp) =>
              `${exp.title || "Role"} at ${exp.company || "Company"}: ${exp.responsibilities || ""}`,
          )
          .join(" | ")
      : "Not provided"
  }`;
}

export async function scoreJobAgainstProfile(
  job: AdzunaJob,
  profile: ScoringProfile,
): Promise<ScoredJob> {
  const client = getAiClient();
  const primaryModel = getModel();
  const fallbackModel = getFallbackModel();
  const userPrompt = buildUserPrompt(job, profile);

  let response;
  try {
    response = await client.chat.completions.create({
      model: primaryModel,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });
  } catch (primaryErr) {
    console.warn(
      `[matcher] Primary model (${primaryModel}) failed — retrying with fallback (${fallbackModel}):`,
      primaryErr instanceof Error ? primaryErr.message : primaryErr,
    );
    response = await client.chat.completions.create({
      model: fallbackModel,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });
  }

  const content = response.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("AI model returned an empty response during scoring.");
  }

  const parsed = extractJsonFromResponse(content);

  const matchScore = Math.max(
    0,
    Math.min(100, Math.round(Number(parsed.matchScore) || 0)),
  );
  const matchReason =
    typeof parsed.matchReason === "string"
      ? parsed.matchReason.trim()
      : "Match score computed based on skills and experience alignment.";
  const matchedSkills = Array.isArray(parsed.matchedSkills)
    ? (parsed.matchedSkills as string[])
        .map((s) => (typeof s === "string" ? s.trim() : String(s).trim()))
        .filter(Boolean)
    : [];
  const missingSkills = Array.isArray(parsed.missingSkills)
    ? (parsed.missingSkills as string[])
        .map((s) => (typeof s === "string" ? s.trim() : String(s).trim()))
        .filter(Boolean)
    : [];

  return { matchScore, matchReason, matchedSkills, missingSkills };
}
