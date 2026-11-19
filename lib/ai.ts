import OpenAI from "openai";
import type { ProfileFormState, WorkExperience } from "@/types/profile";

// Lazy singleton — resolved at call time so env vars are always populated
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
  if (!fallback || fallback === "gemini-2.0-flash-lite" || fallback.includes("big-pickle")) {
    return "gemini-2.5-flash-lite";
  }
  return fallback;
}

export function extractJsonFromResponse(raw: string): Record<string, unknown> {
  if (!raw || !raw.trim()) {
    throw new Error("AI returned an empty response — cannot parse JSON.");
  }

  let cleaned = raw.trim();

  // Strip markdown code fences (```json ... ``` or ``` ... ```)
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();

  // Extract the outermost {...} block
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace >= firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  if (!cleaned) {
    console.error("[ai] extractJsonFromResponse — no JSON object found in raw response:", raw.slice(0, 300));
    throw new Error("AI response did not contain a JSON object.");
  }

  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch (err) {
    console.error("[ai] extractJsonFromResponse — JSON.parse failed. cleaned snippet:", cleaned.slice(0, 300));
    throw new Error(`Failed to parse AI response as JSON: ${err instanceof Error ? err.message : String(err)}`);
  }
}

function normalizeSelectOption(
  value: unknown,
  allowed: string[],
  fallback = "",
): string {
  if (typeof value !== "string" || !value.trim()) return fallback;
  const normalized = value.trim().toLowerCase().replace(/[_-]/g, " ").replace(/\s+level$/, "");
  const match = allowed.find(
    (opt) => opt.toLowerCase().replace(/[_-]/g, " ").replace(/\s+level$/, "") === normalized,
  );
  return match ?? fallback;
}

function normalizeString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : String(item).trim()))
    .filter(Boolean);
}

function normalizeExperiences(value: unknown): WorkExperience[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 3)
    .map((exp: Record<string, unknown>) => ({
      company: normalizeString(exp?.company),
      title: normalizeString(exp?.title),
      startDate: normalizeString(exp?.startDate),
      endDate: normalizeString(exp?.endDate),
      current: Boolean(exp?.current),
      responsibilities: normalizeString(exp?.responsibilities),
    }))
    .filter((exp) => exp.company || exp.title || exp.responsibilities);
}

export type ExtractedProfileData = Partial<Omit<ProfileFormState, "email">>;

export async function extractProfileFromResumeText(
  resumeText: string,
): Promise<ExtractedProfileData> {
  if (!resumeText || resumeText.trim().length < 50) {
    throw new Error("Could not extract sufficient text from this PDF. Please try a different file.");
  }

  const systemPrompt = `You are an expert AI resume parser.
Your task is to extract information from the provided resume text and map it accurately into the specified JSON format.
Ground every field in the provided resume text. Do NOT invent facts. If a field is not mentioned or cannot be determined, return an empty string "" or an empty array [].

Allowed values for specific fields:
- experienceLevel: "Junior" | "Mid-level" | "Senior" | "Lead" | ""
- authorization: "Citizen" | "Permanent Resident" | "Visa Required" | ""
- remotePreference: "Any" | "Remote" | "Hybrid" | "Onsite" | ""
- coverLetterTone: "Formal" | "Casual" | "Enthusiastic" | ""

JSON Schema to return:
{
  "fullName": string,
  "phone": string,
  "location": string,
  "linkedin": string,
  "portfolio": string,
  "authorization": string,
  "currentTitle": string,
  "experienceLevel": string,
  "yearsExperience": string,
  "skills": string[],
  "industries": string[],
  "experiences": [
    {
      "company": string,
      "title": string,
      "startDate": string,
      "endDate": string,
      "current": boolean,
      "responsibilities": string
    }
  ],
  "degree": string,
  "fieldOfStudy": string,
  "institution": string,
  "graduationYear": string,
  "jobTitles": string,
  "remotePreference": string,
  "salaryExpectation": string,
  "preferredLocations": string,
  "coverLetterTone": string
}

Return ONLY valid JSON matching this structure. No commentary or markdown formatting outside the JSON.`;

  const userPrompt = `RESUME TEXT:
${resumeText.slice(0, 15000)}`;

  const client = getAiClient();
  const primaryModel = getModel();
  const fallbackModel = getFallbackModel();

  let response;
  try {
    response = await client.chat.completions.create({
      model: primaryModel,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });
  } catch (primaryErr) {
    console.warn(
      `[ai] Primary model (${primaryModel}) failed — retrying with fallback (${fallbackModel}):`,
      primaryErr instanceof Error ? primaryErr.message : primaryErr,
    );
    response = await client.chat.completions.create({
      model: fallbackModel,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });
  }

  const content = response.choices?.[0]?.message?.content;
  console.log("[ai] raw response snippet:", content?.slice(0, 200));
  if (!content) {
    throw new Error("The AI model returned an empty response.");
  }

  const parsed = extractJsonFromResponse(content);

  const phoneRaw = normalizeString(parsed.phone);
  let sanitizedPhone = phoneRaw;
  const digitsOnly = phoneRaw.replace(/\D/g, "");
  if (digitsOnly.length === 10) {
    sanitizedPhone = digitsOnly;
  } else if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) {
    sanitizedPhone = `+${digitsOnly}`;
  }

  const graduationYearRaw = normalizeString(parsed.graduationYear);
  const gradMatch = graduationYearRaw.match(/\b(19\d{2}|20\d{2})\b/);
  const sanitizedGradYear = gradMatch ? gradMatch[1] : "";

  const yearsExpRaw = normalizeString(parsed.yearsExperience);
  const yearsMatch = yearsExpRaw.match(/\b\d{1,2}\b/);
  const sanitizedYearsExp = yearsMatch ? yearsMatch[0] : "";

  const result: ExtractedProfileData = {
    fullName: normalizeString(parsed.fullName),
    phone: sanitizedPhone,
    location: normalizeString(parsed.location),
    linkedin: normalizeString(parsed.linkedin),
    portfolio: normalizeString(parsed.portfolio),
    authorization: normalizeSelectOption(parsed.authorization, [
      "Citizen",
      "Permanent Resident",
      "Visa Required",
    ]),
    currentTitle: normalizeString(parsed.currentTitle),
    experienceLevel: normalizeSelectOption(parsed.experienceLevel, [
      "Junior",
      "Mid-level",
      "Senior",
      "Lead",
    ]),
    yearsExperience: sanitizedYearsExp,
    skills: normalizeStringArray(parsed.skills),
    industries: normalizeStringArray(parsed.industries),
    experiences: normalizeExperiences(parsed.experiences),
    degree: normalizeString(parsed.degree),
    fieldOfStudy: normalizeString(parsed.fieldOfStudy),
    institution: normalizeString(parsed.institution),
    graduationYear: sanitizedGradYear,
    jobTitles: normalizeString(parsed.jobTitles),
    remotePreference: normalizeSelectOption(parsed.remotePreference, [
      "Any",
      "Remote",
      "Hybrid",
      "Onsite",
    ]),
    salaryExpectation: normalizeString(parsed.salaryExpectation),
    preferredLocations: normalizeString(parsed.preferredLocations),
    coverLetterTone: normalizeSelectOption(parsed.coverLetterTone, [
      "Formal",
      "Casual",
      "Enthusiastic",
    ]),
  };

  return result;
}

export type PolishedExperience = {
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
};

export type PolishedResumeData = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
  currentTitle: string;
  summary: string;
  skills: string[];
  experiences: PolishedExperience[];
  education: {
    degree: string;
    fieldOfStudy: string;
    institution: string;
    graduationYear: string;
  };
};

export type ResumeGenerationInput = {
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  portfolio?: string;
  currentTitle?: string;
  experienceLevel?: string;
  yearsExperience?: string | number;
  skills?: string[];
  experiences?: WorkExperience[];
  degree?: string;
  fieldOfStudy?: string;
  institution?: string;
  graduationYear?: string;
};

export async function generatePolishedResumeData(
  input: ResumeGenerationInput,
): Promise<PolishedResumeData> {
  const experiences = input.experiences || [];
  const skills = input.skills || [];

  const systemPrompt = `You are an elite executive resume writer and career coach.
Your job is to elevate candidate profile details into a polished, high-impact resume representation.
Rules:
1. Ground all claims in the provided candidate data. Do NOT invent employers, job titles, institutions, or dates.
2. Produce a compelling 2-3 sentence professional summary highlighting domain expertise, core capabilities, and impact.
3. For each provided work experience, convert the responsibilities into 2 to 4 crisp, achievement-focused bullet points starting with strong action verbs (e.g., "Architected", "Engineered", "Optimized", "Spearheaded"). Ensure they sound authoritative and professional.
4. Curate a prioritized list of up to 15 relevant technical and industry skills matching the candidate's background.

Return ONLY valid JSON matching this schema:
{
  "summary": string,
  "experiences": [
    {
      "company": string,
      "title": string,
      "bullets": string[]
    }
  ],
  "curatedSkills": string[]
}`;

  const userPrompt = `CANDIDATE DATA:
Name: ${input.fullName}
Target / Current Title: ${input.currentTitle || "Professional"}
Experience Level: ${input.experienceLevel || ""}
Years of Experience: ${input.yearsExperience || ""}
Provided Skills: ${skills.join(", ")}
Education: ${input.degree || ""} in ${input.fieldOfStudy || ""} at ${input.institution || ""} (${input.graduationYear || ""})
Experience History:
${experiences
  .map(
    (exp, i) =>
      `Role ${i + 1}: ${exp.title || "Role"} at ${exp.company || "Company"} (${exp.startDate || ""} - ${exp.current ? "Present" : exp.endDate || ""})\nResponsibilities / Notes: ${exp.responsibilities || "Standard responsibilities for this role"}`,
  )
  .join("\n\n")}`;

  let aiSummary = "";
  const aiBulletsMap = new Map<number, string[]>();
  let curatedSkills: string[] = skills;

  try {
    const client = getAiClient();
    const primaryModel = getModel();
    const fallbackModel = getFallbackModel();

    let response;
    try {
      response = await client.chat.completions.create({
        model: primaryModel,
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });
    } catch (primaryErr) {
      console.warn(
        `[ai] Primary model (${primaryModel}) failed during resume polish — retrying with fallback (${fallbackModel}):`,
        primaryErr instanceof Error ? primaryErr.message : primaryErr,
      );
      response = await client.chat.completions.create({
        model: fallbackModel,
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      });
    }

    const content = response.choices?.[0]?.message?.content;
    if (content) {
      const parsed = extractJsonFromResponse(content);
      if (typeof parsed.summary === "string" && parsed.summary.trim()) {
        aiSummary = parsed.summary.trim();
      }

      if (Array.isArray(parsed.curatedSkills) && parsed.curatedSkills.length > 0) {
        curatedSkills = normalizeStringArray(parsed.curatedSkills);
      }

      if (Array.isArray(parsed.experiences)) {
        parsed.experiences.forEach((exp: Record<string, unknown>, idx: number) => {
          if (Array.isArray(exp?.bullets)) {
            const bullets = normalizeStringArray(exp.bullets);
            if (bullets.length > 0) {
              aiBulletsMap.set(idx, bullets);
            }
          }
        });
      }
    }
  } catch (error) {
    console.error("[ai] generatePolishedResumeData AI call failed, using graceful fallback:", error);
  }

  // Graceful fallback for summary if AI failed or returned empty
  if (!aiSummary) {
    const levelStr = input.experienceLevel ? `${input.experienceLevel} ` : "";
    const titleStr = input.currentTitle || "Professional";
    const expStr = input.yearsExperience ? ` with ${input.yearsExperience}+ years of experience` : "";
    const topSkills = skills.slice(0, 4).join(", ");
    aiSummary = `${levelStr}${titleStr}${expStr} experienced in ${topSkills || "delivering high quality solutions and collaborating across teams"}. Proven track record of solving complex problems and driving impactful results.`;
  }

  const polishedExperiences: PolishedExperience[] = experiences.map((exp, idx) => {
    let bullets = aiBulletsMap.get(idx);
    if (!bullets || bullets.length === 0) {
      // Split raw responsibilities by newlines or periods
      bullets = (exp.responsibilities || "")
        .split(/(?:\r?\n|(?<=[.!?])\s+)/)
        .map((s) => s.trim().replace(/^[-•*]\s*/, ""))
        .filter((s) => s.length > 5);

      if (bullets.length === 0 && (exp.title || exp.company)) {
        bullets = [
          `Executed core responsibilities as ${exp.title || "specialist"} at ${exp.company || "organization"}, contributing to team objectives and deliverables.`,
        ];
      }
    }

    return {
      company: exp.company || "",
      title: exp.title || "",
      startDate: exp.startDate || "",
      endDate: exp.endDate || "",
      current: Boolean(exp.current),
      bullets: bullets.slice(0, 4),
    };
  });

  return {
    fullName: input.fullName,
    email: input.email,
    phone: input.phone || "",
    location: input.location || "",
    linkedin: input.linkedin || "",
    portfolio: input.portfolio || "",
    currentTitle: input.currentTitle || "",
    summary: aiSummary,
    skills: curatedSkills.length > 0 ? curatedSkills : skills,
    experiences: polishedExperiences,
    education: {
      degree: input.degree || "",
      fieldOfStudy: input.fieldOfStudy || "",
      institution: input.institution || "",
      graduationYear: input.graduationYear || "",
    },
  };
}
