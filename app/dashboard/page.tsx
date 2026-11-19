import { redirect } from "next/navigation";
import { connection } from "next/server";

import { CompanyResearchChart } from "@/components/dashboard/CompanyResearchChart";
import { IncompleteProfileBanner } from "@/components/dashboard/IncompleteProfileBanner";
import { JobsOverTimeChart } from "@/components/dashboard/JobsOverTimeChart";
import { MatchScoreDistributionChart } from "@/components/dashboard/MatchScoreDistributionChart";
import {
  RecentActivity,
  type ActivityItem,
} from "@/components/dashboard/RecentActivity";
import {
  StatsBar,
  type DashboardStatsData,
} from "@/components/dashboard/StatsBar";
import { Navbar } from "@/components/layout/Navbar";
import { createInsforgeServer } from "@/lib/insforge-server";
import { getDashboardAnalytics } from "@/lib/posthog-analytics";
import { formatRelativeDate } from "@/lib/utils";

export const instant = false;

type DashboardJobStatsRow = {
  match_score: number | null;
  company_research: unknown;
  found_at: string | null;
};

type DashboardAgentRunRow = {
  id: string;
  status: string;
  job_title_searched: string;
  jobs_found: number;
  started_at: string;
  completed_at: string | null;
};

type DashboardResearchJobRow = {
  id: string;
  company: string;
  company_research: unknown;
  found_at: string;
};

type RecentActivitySource = {
  id: string;
  timestamp: string;
  activity: ActivityItem;
};

function getDashboardStats(jobs: DashboardJobStatsRow[]): DashboardStatsData {
  const scoredJobs = jobs.filter(
    (job): job is DashboardJobStatsRow & { match_score: number } =>
      typeof job.match_score === "number",
  );
  const weekStart = Date.now() - 7 * 24 * 60 * 60 * 1000;

  return {
    totalJobs: jobs.length,
    avgMatchRate:
      scoredJobs.length === 0
        ? 0
        : Math.round(
            scoredJobs.reduce((total, job) => total + job.match_score, 0) /
              scoredJobs.length,
          ),
    companiesResearched: jobs.filter(
      (job) => job.company_research !== null,
    ).length,
    jobsThisWeek: jobs.filter(
      (job) =>
        job.found_at !== null &&
        new Date(job.found_at).getTime() >= weekStart,
    ).length,
  };
}

function getRecentActivities(
  runs: DashboardAgentRunRow[],
  researchedJobs: DashboardResearchJobRow[],
): ActivityItem[] {
  const runActivities: RecentActivitySource[] = runs
    .filter((run) => run.status === "completed")
    .map((run) => {
      const timestamp = run.completed_at ?? run.started_at;

      return {
        id: `run-${run.id}`,
        timestamp,
        activity: {
          id: `run-${run.id}`,
          title: `Found ${run.jobs_found} job${run.jobs_found === 1 ? "" : "s"} for ${run.job_title_searched}`,
          timestamp: formatRelativeDate(new Date(timestamp)),
          type: "search",
        },
      };
    });

  const researchActivities: RecentActivitySource[] = researchedJobs
    .filter((job) => job.company_research !== null)
    .map((job) => ({
      id: `research-${job.id}`,
      timestamp: job.found_at,
      activity: {
        id: `research-${job.id}`,
        title: `Researched ${job.company}`,
        timestamp: formatRelativeDate(new Date(job.found_at)),
        type: "research",
      },
    }));

  return [...runActivities, ...researchActivities]
    .sort(
      (first, second) =>
        new Date(second.timestamp).getTime() -
        new Date(first.timestamp).getTime(),
    )
    .slice(0, 10)
    .map((source) => source.activity);
}

export default async function DashboardPage() {
  await connection();

  const insforge = await createInsforgeServer();
  const { data: userData, error: userError } =
    await insforge.auth.getCurrentUser();

  if (userError || !userData?.user) {
    redirect("/login");
  }

  const { data: profile } = await insforge
    .database.from("profiles")
    .select("is_complete")
    .eq("id", userData.user.id)
    .maybeSingle();

  const { data: jobStats, error: jobStatsError } = await insforge.database
    .from("jobs")
    .select("match_score, company_research, found_at")
    .eq("user_id", userData.user.id);

  if (jobStatsError) {
    console.error("[dashboard] Failed to load dashboard stats", jobStatsError);
    throw new Error("Unable to load dashboard statistics");
  }

  const { data: agentRuns, error: agentRunsError } = await insforge.database
    .from("agent_runs")
    .select("id, status, job_title_searched, jobs_found, started_at, completed_at")
    .eq("user_id", userData.user.id)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(10);

  if (agentRunsError) {
    console.error("[dashboard] Failed to load recent agent runs", agentRunsError);
    throw new Error("Unable to load recent activity");
  }

  const { data: researchedJobs, error: researchedJobsError } =
    await insforge.database
      .from("jobs")
      .select("id, company, company_research, found_at")
      .eq("user_id", userData.user.id)
      .order("found_at", { ascending: false })
      .limit(50);

  if (researchedJobsError) {
    console.error(
      "[dashboard] Failed to load recent company research",
      researchedJobsError,
    );
    throw new Error("Unable to load recent activity");
  }

  const isProfileComplete = profile?.is_complete ?? false;
  const stats = getDashboardStats(jobStats ?? []);
  const recentActivities = getRecentActivities(
    (agentRuns ?? []) as DashboardAgentRunRow[],
    (researchedJobs ?? []) as DashboardResearchJobRow[],
  );
  const analytics = await getDashboardAnalytics(userData.user.id);

  return (
    <main className="min-h-screen bg-background">
      <Navbar showLogout />

      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 space-y-6">
        {/* Profile Completion Alert Banner */}
        <IncompleteProfileBanner isProfileComplete={isProfileComplete} />

        {/* 4 Stat Cards */}
        <StatsBar data={stats} />

        {/* Middle Row: Recent Activity & Company Research Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RecentActivity activities={recentActivities} />
          <CompanyResearchChart data={analytics.companyResearch} />
        </div>

        {/* Bottom Row: Jobs Found Over Time (~60%) & Match Score Distribution (~40%) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <JobsOverTimeChart data={analytics.jobsOverTime} />
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <MatchScoreDistributionChart
              data={analytics.matchScoreDistribution}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
