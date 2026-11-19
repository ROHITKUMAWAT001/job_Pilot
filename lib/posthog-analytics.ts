import type {
  DailyActivityData,
  MatchScoreBucket,
  TimePointData,
} from "@/components/dashboard/chart-types";

type HogQLResult = {
  results?: unknown;
};

function isHogQLResult(payload: unknown): payload is HogQLResult {
  return typeof payload === "object" && payload !== null;
}

function getPostHogConfig(): {
  host: string;
  projectId: string;
  personalApiKey: string;
} | null {
  const configuredHost = process.env.NEXT_PUBLIC_POSTHOG_HOST?.replace(
    /\/$/,
    "",
  );
  const host = configuredHost?.replace(
    /\.i\.posthog\.com$/,
    ".posthog.com",
  );
  const projectId = process.env.POSTHOG_PROJECT_ID;
  const personalApiKey = process.env.POSTHOG_PERSONAL_API_KEY;

  if (!host || !projectId || !personalApiKey) {
    console.warn(
      "[posthog-analytics] PostHog query configuration is incomplete.",
    );
    return null;
  }

  return { host, projectId, personalApiKey };
}

async function queryPostHog(
  query: string,
): Promise<unknown[]> {
  const config = getPostHogConfig();
  if (!config) return [];

  try {
    const response = await fetch(
      `${config.host}/api/projects/${config.projectId}/query/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.personalApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: {
            kind: "HogQLQuery",
            query,
          },
        }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      console.error(
        "[posthog-analytics] PostHog query failed",
        response.status,
      );
      return [];
    }

    const payload: unknown = await response.json();
    if (typeof payload !== "object" || payload === null) return [];

    if (!isHogQLResult(payload)) return [];
    return Array.isArray(payload.results) ? payload.results : [];
  } catch (error) {
    console.error("[posthog-analytics] PostHog query failed", error);
    return [];
  }
}

function escapeHogQLString(value: string): string {
  return value.replace(/'/g, "''");
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getDateRange(days: number): string[] {
  const dates: string[] = [];
  const now = new Date();

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - offset,
      ),
    );
    dates.push(toDateKey(date));
  }

  return dates;
}

function getRowCount(row: unknown): number {
  if (!Array.isArray(row) || typeof row[1] !== "number") return 0;
  return Number.isFinite(row[1]) ? row[1] : 0;
}

function getRowValue(row: unknown): string {
  if (!Array.isArray(row) || typeof row[0] !== "string") return "";
  return row[0];
}

export type DashboardAnalyticsData = {
  jobsOverTime: TimePointData[];
  matchScoreDistribution: MatchScoreBucket[];
  companyResearch: DailyActivityData[];
};

export async function getDashboardAnalytics(
  userId: string,
): Promise<DashboardAnalyticsData> {
  const escapedUserId = escapeHogQLString(userId);

  const [jobRows, matchRows, researchRows] = await Promise.all([
    queryPostHog(
      `SELECT toDate(timestamp) AS day, count() AS count
       FROM events
       WHERE event = 'job_found'
         AND distinct_id = '${escapedUserId}'
         AND timestamp >= now() - interval 30 day
       GROUP BY day
       ORDER BY day ASC`,
    ),
    queryPostHog(
      `SELECT toFloat64OrNull(JSONExtractString(properties, 'matchScore')) AS match_score
       FROM events
       WHERE event = 'job_found'
         AND distinct_id = '${escapedUserId}'`,
    ),
    queryPostHog(
      `SELECT toDate(timestamp) AS day, count() AS count
       FROM events
       WHERE event = 'company_researched'
         AND distinct_id = '${escapedUserId}'
         AND timestamp >= now() - interval 7 day
       GROUP BY day
       ORDER BY day ASC`,
    ),
  ]);

  const jobsByDay = new Map<string, number>();
  for (const row of jobRows) {
    const day = getRowValue(row);
    if (day) jobsByDay.set(day.slice(0, 10), getRowCount(row));
  }

  const jobsOverTime = getDateRange(30).map((date) => ({
    day: new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`)),
    count: jobsByDay.get(date) ?? 0,
  }));

  const matchScoreDistribution: MatchScoreBucket[] = [
    { range: "50-60%", count: 0 },
    { range: "60-70%", count: 0 },
    { range: "70-80%", count: 0 },
    { range: "80-90%", count: 0 },
    { range: "90-100%", count: 0 },
  ];

  for (const row of matchRows) {
    if (!Array.isArray(row) || typeof row[0] !== "number") continue;
    const score = row[0];
    if (score >= 50 && score < 60) matchScoreDistribution[0].count += 1;
    else if (score >= 60 && score < 70) matchScoreDistribution[1].count += 1;
    else if (score >= 70 && score < 80) matchScoreDistribution[2].count += 1;
    else if (score >= 80 && score < 90) matchScoreDistribution[3].count += 1;
    else if (score >= 90 && score <= 100) matchScoreDistribution[4].count += 1;
  }

  const researchByDay = new Map<string, number>();
  for (const row of researchRows) {
    const day = getRowValue(row);
    if (day) researchByDay.set(day.slice(0, 10), getRowCount(row));
  }

  const companyResearch = getDateRange(7).map((date) => ({
    day: new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`)),
    count: researchByDay.get(date) ?? 0,
  }));

  return {
    jobsOverTime,
    matchScoreDistribution,
    companyResearch,
  };
}
