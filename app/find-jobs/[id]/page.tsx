import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import type { JobRow } from "@/agent/types";
import { ApplyNowButton } from "@/components/job-details/ApplyNowButton";
import { CompanyResearchCard } from "@/components/job-details/CompanyResearchCard";
import { JobDescriptionCard } from "@/components/job-details/JobDescriptionCard";
import { JobHeader } from "@/components/job-details/JobHeader";
import { JobInfoCards } from "@/components/job-details/JobInfoCards";
import { MatchReasoningCard } from "@/components/job-details/MatchReasoningCard";
import { SkillsComparisonCard } from "@/components/job-details/SkillsComparisonCard";
import { Navbar } from "@/components/layout/Navbar";
import { createInsforgeServer } from "@/lib/insforge-server";
import { requireAuthenticatedUser } from "@/lib/require-auth";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export default async function JobDetailsPage({ params }: PageProps) {
  await requireAuthenticatedUser();

  const { id } = await params;

  const insforge = await createInsforgeServer();
  const { data: authData } = await insforge.auth.getCurrentUser();
  const userId = authData?.user?.id;

  const { data: job, error } =
    userId && isUuid(id)
      ? await insforge.database
          .from("jobs")
          .select("*")
          .eq("id", id)
          .eq("user_id", userId)
          .maybeSingle()
      : { data: null, error: null };

  if (error) {
    console.error("[JobDetailsPage] Failed to fetch job:", error);
  }

  if (!job) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar showLogout />
        <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6">
          <div className="rounded-2xl border border-border bg-surface p-10 shadow-sm">
            <h1 className="text-xl font-bold text-text-primary">
              Job Not Found
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              The job listing you requested could not be found or you do not have permission to view it.
            </p>
            <div className="mt-6">
              <Link
                href="/find-jobs"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark"
              >
                <ChevronLeft className="h-4 w-4" />
                Return to Find Jobs
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const jobRecord = job as JobRow;
  const externalUrl = jobRecord.external_apply_url || jobRecord.source_url;

  return (
    <main className="min-h-screen bg-background">
      <Navbar showLogout />
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div>
          <Link
            href="/find-jobs"
            className="inline-flex items-center gap-1 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Jobs
          </Link>
        </div>

        {/* 1. Job Header */}
        <JobHeader
          title={jobRecord.title}
          company={jobRecord.company}
          matchScore={jobRecord.match_score}
          externalUrl={externalUrl}
        />

        {/* 2. Info Cards */}
        <JobInfoCards
          salary={jobRecord.salary}
          location={jobRecord.location}
          jobType={jobRecord.job_type}
          foundAt={jobRecord.found_at}
        />

        {/* 3. AI Match Reasoning */}
        <MatchReasoningCard matchReason={jobRecord.match_reason} />

        {/* 4. Required Skills vs Your Profile */}
        <SkillsComparisonCard
          matchedSkills={jobRecord.matched_skills || []}
          missingSkills={jobRecord.missing_skills || []}
        />

        {/* 5. Job Description */}
        <JobDescriptionCard
          jobId={jobRecord.id}
          companyName={jobRecord.company}
          aboutRole={jobRecord.about_role}
          responsibilities={jobRecord.responsibilities}
          requirements={jobRecord.requirements}
          niceToHave={jobRecord.nice_to_have}
          externalUrl={externalUrl}
        />

        {/* 6. Company Research */}
        <CompanyResearchCard
          jobId={jobRecord.id}
          companyName={jobRecord.company}
          existingResearch={jobRecord.company_research}
        />

        {/* 7. Apply Now Action */}
        <ApplyNowButton company={jobRecord.company} externalUrl={externalUrl} />
      </div>
    </main>
  );
}
