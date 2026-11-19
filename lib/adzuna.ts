import type { AdzunaJob } from "@/agent/types";

const COUNTRY_KEYWORDS: Record<string, string[]> = {
  gb: [
    "london", "manchester", "birmingham", "edinburgh", "glasgow", "bristol",
    "leeds", "liverpool", "uk", "united kingdom", "england", "scotland", "wales",
  ],
  au: [
    "sydney", "melbourne", "brisbane", "perth", "adelaide", "canberra",
    "australia",
  ],
  ca: [
    "toronto", "vancouver", "montreal", "ottawa", "calgary", "canada",
  ],
  in: [
    "mumbai", "bangalore", "bengaluru", "delhi", "hyderabad", "chennai",
    "pune", "kolkata", "india",
  ],
};

export function detectCountry(location: string): string {
  if (!location) return "us";
  const lower = location.toLowerCase();
  for (const [code, keywords] of Object.entries(COUNTRY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return code;
    }
  }
  return "us";
}

export async function searchJobs(
  jobTitle: string,
  location: string,
  country?: string,
): Promise<AdzunaJob[]> {
  const resolvedCountry = country || detectCountry(location);

  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    throw new Error(
      "Adzuna API credentials are not set. Add ADZUNA_APP_ID and ADZUNA_APP_KEY to .env.local.",
    );
  }

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    what: jobTitle,
    category: "it-jobs",
    results_per_page: "10",
    "content-type": "application/json",
  });

  // Only add where if location is provided
  if (location.trim()) {
    params.set("where", location);
  }

  const url = `https://api.adzuna.com/v1/api/jobs/${resolvedCountry}/search/1?${params}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Adzuna API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return (data.results || []) as AdzunaJob[];
}
