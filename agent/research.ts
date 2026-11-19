import OpenAI from "openai";

import type { CompanyResearchDossier } from "@/agent/types";
import { extractJsonFromResponse } from "@/lib/ai";
import { createInsforgeServer } from "@/lib/insforge-server";
import { createPostHogServer } from "@/lib/posthog-server";

// ---------------------------------------------------------------------------
// AI Clients: Multi-Tier Strategy (OpenRouter Free -> Fallback -> Gemini)
// ---------------------------------------------------------------------------

function getOpenRouterClient(): { client: OpenAI; model: string; fallbackModel: string } | null {
  const apiKey =
    process.env.OPENROUTER_API_KEY ||
    process.env.OPEN_R ||
    "";
  const baseURL = process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";

  if (!apiKey) return null;

  return {
    client: new OpenAI({
      baseURL,
      apiKey,
      defaultHeaders: {
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "JobPilot Company Research Agent",
      },
    }),
    model: process.env.OPENROUTER_MODEL?.trim() || "openrouter/free",
    fallbackModel: process.env.OPENROUTER_FALLBACK_MODEL?.trim() || "nvidia/nemotron-3.5-lightning:free",
  };
}

function getGeminiClient(): { client: OpenAI; model: string } | null {
  const apiKey = process.env.AI_API_KEY || process.env.AI_API_AI_API_KEY || process.env.OPENAI_API_KEY || "";
  const baseURL = process.env.AI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai/";

  if (!apiKey) return null;

  return {
    client: new OpenAI({ baseURL, apiKey }),
    model: process.env.AI_FALLBACK_MODEL?.trim() || "gemini-2.5-flash",
  };
}

// ---------------------------------------------------------------------------
// Homepage URL derivation
// ---------------------------------------------------------------------------

export async function deriveCompanyHomepage(
  redirectUrl: string | null,
  companyName: string,
): Promise<string> {
  const cleanCompanyName = companyName.toLowerCase().replace(/[^a-z0-9]/g, "");
  const defaultFallback = `https://www.${cleanCompanyName || "company"}.com`;

  if (!redirectUrl) return defaultFallback;

  try {
    // Follow redirect natively before browser opens (timeout 5s)
    const res = await fetch(redirectUrl, {
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    const finalUrl = res.url;
    if (finalUrl && !finalUrl.includes("adzuna.com")) {
      const parsed = new URL(finalUrl);
      const hostParts = parsed.hostname.split(".");
      // Strip subdomains: e.g. jobs.stripe.com -> stripe.com
      const rootDomain =
        hostParts.length > 2 ? hostParts.slice(-2).join(".") : parsed.hostname;
      return `https://${rootDomain}`;
    }
  } catch (err) {
    console.warn("[agent/research] Native redirect resolution failed, falling back to company domain:", err);
  }

  return defaultFallback;
}

// ---------------------------------------------------------------------------
// HTML text & link helper
// ---------------------------------------------------------------------------

function extractTextAndLinks(html: string, baseUrl: string): { text: string; links: { url: string; kind: string }[] } {
  // Strip script and style tags
  const cleanHtml = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ");

  // Extract links
  const links: { url: string; kind: string }[] = [];
  const linkRegex = /<a\s+(?:[^>]*?\s+)?href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(cleanHtml)) !== null) {
    const rawHref = match[1];
    const linkText = match[2].replace(/<[^>]+>/g, " ").trim().toLowerCase();

    try {
      const resolved = new URL(rawHref, baseUrl);
      if (resolved.protocol === "http:" || resolved.protocol === "https:") {
        const fullUrl = resolved.origin + resolved.pathname;
        let kind = "other";
        if (/about|who-we-are|company/i.test(fullUrl + " " + linkText)) kind = "about";
        else if (/eng|tech|developer/i.test(fullUrl + " " + linkText)) kind = "engineering";
        else if (/product|features|solution/i.test(fullUrl + " " + linkText)) kind = "product";
        else if (/blog|news|insights/i.test(fullUrl + " " + linkText)) kind = "blog";
        else if (/culture|team|values/i.test(fullUrl + " " + linkText)) kind = "team";
        else if (/career|jobs|join/i.test(fullUrl + " " + linkText)) kind = "careers";

        links.push({ url: fullUrl, kind });
      }
    } catch {
      // ignore invalid URLs
    }
  }

  // Extract readable text (strip all remaining HTML tags)
  const text = cleanHtml
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 15000); // Reasonable sample for LLM context

  return { text, links };
}

// ---------------------------------------------------------------------------
// Browserbase Website Extraction
// ---------------------------------------------------------------------------

type ScrapedWebsiteResult = {
  websiteData: string;
  sources: string[];
};

export async function scrapeCompanyWebsite(
  homepageUrl: string,
): Promise<ScrapedWebsiteResult> {
  const browserbaseKey = process.env.BROWSERBASE_API_KEY;

  if (!browserbaseKey) {
    console.warn(
      "[agent/research] Browserbase credentials not configured. Proceeding with fallback synthesis.",
    );
    return { websiteData: "", sources: [homepageUrl] };
  }

  const sources: string[] = [homepageUrl];

  try {
    const { browserbase } = await import("@browserbasehq/stagehand");

    // Fetch rendered homepage through Browserbase anti-bot cloud network
    const homepageRes = await browserbase.fetch({
      apiKey: browserbaseKey,
      url: homepageUrl,
    });

    const rawContent = homepageRes?.content;
    const homepageHtml =
      typeof rawContent === "string"
        ? rawContent
        : rawContent
          ? JSON.stringify(rawContent)
          : "";
    if (!homepageHtml) {
      console.warn("[agent/research] Homepage fetch returned empty content.");
      return { websiteData: "", sources };
    }

    const { text: homepageText, links } = extractTextAndLinks(homepageHtml, homepageUrl);

    // Prioritize sub-page links from the same domain
    const candidateSubpages = links
      .filter((l) => {
        try {
          return new URL(l.url).hostname === new URL(homepageUrl).hostname;
        } catch {
          return false;
        }
      })
      .sort((a, b) => {
        const priority: Record<string, number> = {
          about: 1,
          engineering: 2,
          product: 3,
          blog: 4,
          team: 5,
          careers: 6,
          other: 7,
        };
        return (priority[a.kind] || 99) - (priority[b.kind] || 99);
      })
      // Unique URLs only
      .filter((l, idx, arr) => arr.findIndex((x) => x.url === l.url) === idx)
      .slice(0, 3);

    const subpageSnippets: string[] = [];

    for (const sub of candidateSubpages) {
      try {
        sources.push(sub.url);
        const subRes = await browserbase.fetch({
          apiKey: browserbaseKey,
          url: sub.url,
        });

        if (subRes?.content) {
          const rawSubContent = subRes.content;
          const subHtml =
            typeof rawSubContent === "string"
              ? rawSubContent
              : JSON.stringify(rawSubContent);
          const { text: subText } = extractTextAndLinks(subHtml, sub.url);
          subpageSnippets.push(`[Subpage: ${sub.kind} (${sub.url})]\n${subText.slice(0, 4000)}`);
        }
      } catch (subErr) {
        console.warn(`[agent/research] Subpage fetch failed for ${sub.url}:`, subErr);
      }
    }

    const compiledData = `[Homepage: ${homepageUrl}]\n${homepageText.slice(0, 6000)}\n\n${subpageSnippets.join("\n\n")}`;

    return {
      websiteData: compiledData.trim(),
      sources,
    };
  } catch (err) {
    console.warn(
      "[agent/research] Browserbase extraction failed, proceeding with fallback synthesis:",
      err,
    );
    return { websiteData: "", sources };
  }
}

// ---------------------------------------------------------------------------
// AI Dossier Synthesis
// ---------------------------------------------------------------------------

const SYSTEM_PROMPT = `You are a sharp career strategist preparing a candidate to apply for a specific role.
You are given (a) research collected from the company's own website, (b) the job posting,
and (c) the candidate's profile. Produce a concise, concrete briefing that gives this
specific candidate an edge for this specific role.

Rules:
- Ground every company claim in the provided research or job posting. Never invent
  funding, customers, headcount, or facts. If research was thin, infer carefully from
  the job posting and say what's inferred.
- Be specific to THIS candidate. Connect their actual skills and past work to this
  company's stack, product, and values. No generic advice that would apply to anyone.
- Turn the candidate's missing skills into a strategy: how to frame the gap honestly
  and what adjacent experience to lean on.
- Talking points and questions must reference real things from the research, the kind
  of detail that signals the candidate did their homework.
- Keep every item tight: one or two sentences. No fluff.

Return ONLY valid JSON matching this exact structure:
{
  "companyOverview": "string",
  "techStack": ["string"],
  "culture": ["string"],
  "whyThisRole": "string",
  "yourEdge": ["string"],
  "gapsToAddress": ["string"],
  "smartQuestions": ["string"],
  "interviewPrep": ["string"],
  "sources": ["string"]
}`;

type SynthesizeInput = {
  websiteData: string;
  sources: string[];
  job: {
    title: string;
    company: string;
    aboutRole: string;
    matchedSkills: string[];
    missingSkills: string[];
  };
  profile: {
    currentTitle: string | null;
    yearsExperience: number | null;
    experienceLevel: string | null;
    skills: string[];
    workExperience: unknown[];
  };
};

export async function synthesizeResearchDossier(
  input: SynthesizeInput,
): Promise<CompanyResearchDossier> {
  const userPrompt = `COMPANY RESEARCH (from their website):
${input.websiteData || "Public website could not be scraped. Infer company context strictly from the job posting and company name."}

JOB POSTING:
Title: ${input.job.title}
Company: ${input.job.company}
Description: ${input.job.aboutRole || "No description provided."}
Matched Skills: ${input.job.matchedSkills.join(", ") || "None"}
Missing Skills: ${input.job.missingSkills.join(", ") || "None"}

CANDIDATE PROFILE:
Current Title: ${input.profile.currentTitle || "Not specified"}
Years of Experience: ${input.profile.yearsExperience ?? "Not specified"}
Experience Level: ${input.profile.experienceLevel || "Not specified"}
Skills: ${input.profile.skills.join(", ") || "None"}
Work Experience: ${JSON.stringify(input.profile.workExperience || [])}

Please synthesize the 9-field dossier JSON now.`;

  async function callLLM(
    client: OpenAI,
    modelName: string,
  ): Promise<string> {
    const res = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
    });
    return res.choices[0]?.message?.content || "";
  }

  let rawOutput = "";
  const openRouter = getOpenRouterClient();
  const gemini = getGeminiClient();

  // Tier 1: OpenRouter primary model
  if (openRouter) {
    try {
      rawOutput = await callLLM(openRouter.client, openRouter.model);
    } catch (err) {
      console.warn(`[agent/research] OpenRouter primary (${openRouter.model}) failed:`, err);
      // Tier 2: OpenRouter fallback model
      try {
        rawOutput = await callLLM(openRouter.client, openRouter.fallbackModel);
      } catch (fallbackErr) {
        console.warn(`[agent/research] OpenRouter fallback (${openRouter.fallbackModel}) failed:`, fallbackErr);
      }
    }
  }

  // Tier 3: Direct Gemini fallback
  if (!rawOutput && gemini) {
    try {
      rawOutput = await callLLM(gemini.client, gemini.model);
    } catch (geminiErr) {
      console.error("[agent/research] Gemini direct fallback failed:", geminiErr);
    }
  }

  if (!rawOutput) {
    throw new Error("All AI models failed to generate company research dossier.");
  }

  const parsed = extractJsonFromResponse(rawOutput);
  const validSources = [
    ...input.sources,
    ...(Array.isArray(parsed.sources)
      ? parsed.sources.map((source) => String(source).trim())
      : []),
  ].filter((source) => {
    try {
      const url = new URL(source);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  });

  // Validate and normalize all 9 fields
  const dossier: CompanyResearchDossier = {
    companyOverview: typeof parsed.companyOverview === "string" ? parsed.companyOverview.trim() : "",
    techStack: Array.isArray(parsed.techStack)
      ? parsed.techStack.map((s) => String(s).trim()).filter(Boolean)
      : [],
    culture: Array.isArray(parsed.culture)
      ? parsed.culture.map((s) => String(s).trim()).filter(Boolean)
      : [],
    whyThisRole: typeof parsed.whyThisRole === "string" ? parsed.whyThisRole.trim() : "",
    yourEdge: Array.isArray(parsed.yourEdge)
      ? parsed.yourEdge.map((s) => String(s).trim()).filter(Boolean)
      : [],
    gapsToAddress: Array.isArray(parsed.gapsToAddress)
      ? parsed.gapsToAddress.map((s) => String(s).trim()).filter(Boolean)
      : [],
    smartQuestions: Array.isArray(parsed.smartQuestions)
      ? parsed.smartQuestions.map((s) => String(s).trim()).filter(Boolean)
      : [],
    interviewPrep: Array.isArray(parsed.interviewPrep)
      ? parsed.interviewPrep.map((s) => String(s).trim()).filter(Boolean)
      : [],
    sources: Array.from(new Set(validSources)),
  };

  return dossier;
}

// ---------------------------------------------------------------------------
// Main Orchestrator: researchCompany
// ---------------------------------------------------------------------------

export async function researchCompany(
  jobId: string,
  userId: string,
): Promise<{ success: boolean; dossier?: CompanyResearchDossier; error?: string }> {
  try {
    const insforge = await createInsforgeServer();

    // 1 — Fetch Job
    const { data: job, error: jobError } = await insforge.database
      .from("jobs")
      .select("*")
      .eq("id", jobId)
      .eq("user_id", userId)
      .maybeSingle();

    if (jobError || !job) {
      return { success: false, error: "Job record not found." };
    }

    // 2 — Fetch Profile
    const { data: profile, error: profileError } = await insforge.database
      .from("profiles")
      .select("id, current_title, years_experience, experience_level, skills, work_experience")
      .eq("id", userId)
      .maybeSingle();

    if (profileError || !profile) {
      return { success: false, error: "User profile not found. Complete your profile first." };
    }

    // 3 — Derive Homepage URL
    const homepageUrl = await deriveCompanyHomepage(
      job.external_apply_url || job.source_url,
      job.company,
    );

    // 4 — Scrape website (or graceful fallback)
    const scrapeResult = await scrapeCompanyWebsite(homepageUrl);

    // 5 — Synthesize structured dossier
    const dossier = await synthesizeResearchDossier({
      websiteData: scrapeResult.websiteData,
      sources: scrapeResult.sources,
      job: {
        title: job.title,
        company: job.company,
        aboutRole: job.about_role || "",
        matchedSkills: job.matched_skills || [],
        missingSkills: job.missing_skills || [],
      },
      profile: {
        currentTitle: profile.current_title,
        yearsExperience: profile.years_experience,
        experienceLevel: profile.experience_level,
        skills: profile.skills || [],
        workExperience: profile.work_experience || [],
      },
    });

    // 6 — Persist dossier to jobs.company_research JSONB
    const { error: updateError } = await insforge.database
      .from("jobs")
      .update({ company_research: dossier })
      .eq("id", jobId)
      .eq("user_id", userId);

    if (updateError) {
      console.error("[agent/research] Failed to save company research dossier:", updateError);
      return { success: false, error: "Failed to persist dossier to database." };
    }

    // 7 — Track PostHog Event
    try {
      const posthog = createPostHogServer();
      if (posthog) {
        posthog.capture({
          distinctId: userId,
          event: "company_researched",
          properties: {
            userId,
            jobId,
            company: job.company,
          },
        });
        await posthog.shutdown();
      }
    } catch (phErr) {
      console.warn("[agent/research] PostHog event logging failed:", phErr);
    }

    return {
      success: true,
      dossier,
    };
  } catch (err) {
    console.error("[agent/research] Unexpected error during company research:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Company research failed unexpectedly.",
    };
  }
}
