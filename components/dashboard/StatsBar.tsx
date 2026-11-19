interface StatCardProps {
  title: string;
  value: string | number;
  trend?: string;
  subtext: string;
}

function StatCard({ title, value, trend, subtext }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs transition-shadow hover:shadow-sm">
      <p className="text-sm font-medium text-text-secondary">{title}</p>
      <div className="mt-2 text-3xl font-semibold tracking-tight text-text-primary">
        {value}
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-xs text-text-muted">
        {trend && (
          <span className="inline-flex items-center rounded-full bg-success-lightest px-2 py-0.5 font-medium text-success">
            {trend}
          </span>
        )}
        <span>{subtext}</span>
      </div>
    </div>
  );
}

export interface DashboardStatsData {
  totalJobs: number;
  avgMatchRate: number;
  companiesResearched: number;
  jobsThisWeek: number;
}

interface StatsBarProps {
  data: DashboardStatsData;
}

export function StatsBar({ data }: StatsBarProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Jobs Found"
        value={data.totalJobs}
        subtext="All saved jobs"
      />
      <StatCard
        title="Avg. Match Rate"
        value={`${data.avgMatchRate}%`}
        subtext="Across all jobs"
      />
      <StatCard
        title="Companies Researched"
        value={data.companiesResearched}
        subtext="Total researched"
      />
      <StatCard
        title="Jobs This Week"
        value={data.jobsThisWeek}
        subtext="New this week"
      />
    </div>
  );
}
