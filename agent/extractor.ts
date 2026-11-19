import OpenAI from "openai";

import { extractJsonFromResponse } from "@/lib/ai";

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

export type ExtractedJobDetails = {
  aboutRole: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
};

const SYSTEM_PROMPT = `You are a technical recruiter and job specification specialist.
You will receive a job title, company name, required skills, and an excerpt or preview snippet of a job description (which may be cut off mid-sentence).

Your goal is to reconstruct and synthesize a complete, professional, and structured job specification based on the provided information.

Rules:
1. "aboutRole": A polished, complete, and engaging 2-3 sentence summary of the role. Do NOT leave sentences unfinished.
2. "responsibilities": 4-6 clear, actionable bullet points describing day-to-day duties appropriate for this title and tech stack.
3. "requirements": 4-6 specific technical and professional requirements matching the skills and experience level.
4. "niceToHave": 2-3 desirable bonus qualifications or technologies.

Return ONLY valid JSON matching this exact structure:
{
  "aboutRole": "string",
  "responsibilities": ["string"],
  "requirements": ["string"],
  "niceToHave": ["string"]
}`;

export async function extractJobDetails(
  title: string,
  company: string,
  rawSnippet: string,
  matchedSkills: string[] = [],
  missingSkills: string[] = [],
): Promise<ExtractedJobDetails> {
  const client = getAiClient();
  const primaryModel = getModel();
  const fallbackModel = getFallbackModel();

  const userPrompt = `Job Title: ${title}
Company: ${company}
Skills from Profile & Job: ${[...matchedSkills, ...missingSkills].join(", ") || "None specified"}

Description Snippet:
${rawSnippet || "No description provided."}

Please synthesize the complete structured job details in JSON.`;

  async function callModel(model: string): Promise<string> {
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });
    return response.choices[0]?.message?.content || "";
  }

  let raw = "";
  try {
    raw = await callModel(primaryModel);
  } catch (primaryErr) {
    console.warn(
      `[agent/extractor] Primary model ${primaryModel} failed, trying fallback ${fallbackModel}:`,
      primaryErr,
    );
    raw = await callModel(fallbackModel);
  }

  const parsed = extractJsonFromResponse(raw);

  return {
    aboutRole:
      typeof parsed.aboutRole === "string" && parsed.aboutRole.trim()
        ? parsed.aboutRole.trim()
        : rawSnippet,
    responsibilities: Array.isArray(parsed.responsibilities)
      ? parsed.responsibilities.filter((r): r is string => typeof r === "string")
      : [],
    requirements: Array.isArray(parsed.requirements)
      ? parsed.requirements.filter((r): r is string => typeof r === "string")
      : [],
    niceToHave: Array.isArray(parsed.niceToHave)
      ? parsed.niceToHave.filter((r): r is string => typeof r === "string")
      : [],
  };
}
