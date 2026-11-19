import type {
  AdzunaJob,
  DiscoveryResult,
  ScoredAdzunaJob,
  ScoringProfile,
} from "@/agent/types";
import { scoreJobAgainstProfile } from "@/agent/matcher";
import { searchJobs } from "@/lib/adzuna";
import { MATCH_THRESHOLD } from "@/lib/utils";

export async function discoverJobs(
  jobTitle: string,
  location: string,
  profile: ScoringProfile,
): Promise<DiscoveryResult> {
  try {
    // Step 1 — Fetch jobs from Adzuna
    const adzunaJobs: AdzunaJob[] = await searchJobs(jobTitle, location);

    if (adzunaJobs.length === 0) {
      return {
        success: true,
        scoredJobs: [],
        totalFound: 0,
        strongMatches: 0,
      };
    }

    // Step 2 — Score jobs sequentially so Gemini free-tier quotas are not exhausted.
    const scoringResults = [];
    for (let i = 0; i < adzunaJobs.length; i++) {
      try {
        scoringResults.push({
          status: "fulfilled" as const,
          value: await scoreJobAgainstProfile(adzunaJobs[i], profile),
        });
      } catch (reason) {
        scoringResults.push({
          status: "rejected" as const,
          reason,
        });
      }

      if (i < adzunaJobs.length - 1) {
        await new Promise<void>((resolve) => setTimeout(resolve, 12_000));
      }
    }

    // Step 3 — Combine results, handling partial failures gracefully
    const scoredJobs: ScoredAdzunaJob[] = [];

    for (let i = 0; i < adzunaJobs.length; i++) {
      const result = scoringResults[i];
      if (result.status === "fulfilled") {
        scoredJobs.push({
          adzunaJob: adzunaJobs[i],
          scoring: result.value,
        });
      } else {
        // Scoring failed for this job — save with score 0 so user still sees it
        console.error(
          `[agent/adzuna] Scoring failed for "${adzunaJobs[i].title}" at ${adzunaJobs[i].company.display_name}:`,
          result.reason,
        );
        scoredJobs.push({
          adzunaJob: adzunaJobs[i],
          scoring: {
            matchScore: 0,
            matchReason: "Scoring could not be completed for this job.",
            matchedSkills: [],
            missingSkills: [],
          },
        });
      }
    }

    const strongMatches = scoredJobs.filter(
      (sj) => sj.scoring.matchScore >= MATCH_THRESHOLD,
    ).length;

    return {
      success: true,
      scoredJobs,
      totalFound: scoredJobs.length,
      strongMatches,
    };
  } catch (error) {
    console.error("[agent/adzuna] discoverJobs failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
