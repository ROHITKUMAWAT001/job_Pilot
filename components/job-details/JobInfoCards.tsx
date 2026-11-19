import { Banknote, Briefcase, Calendar, MapPin } from "lucide-react";

import { formatRelativeDate } from "@/lib/utils";

type Props = {
  salary: string | null;
  location: string | null;
  jobType: string | null;
  foundAt: string;
};

function formatJobType(jobType: string | null): string {
  if (!jobType) return "—";
  const normalized = jobType.toLowerCase().trim();
  if (normalized === "fulltime" || normalized === "full-time" || normalized === "full_time") {
    return "Full-time";
  }
  if (normalized === "parttime" || normalized === "part-time" || normalized === "part_time") {
    return "Part-time";
  }
  if (normalized === "contract") {
    return "Contract";
  }
  return jobType.charAt(0).toUpperCase() + jobType.slice(1);
}

export function JobInfoCards({ salary, location, jobType, foundAt }: Props) {
  const relativeDate = foundAt
    ? formatRelativeDate(new Date(foundAt))
    : "Recently";

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {/* Salary Card */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success-lightest text-success">
          <Banknote className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-text-primary">
            {salary || "—"}
          </p>
          <p className="text-[11px] font-bold tracking-wider text-text-muted uppercase">
            Salary Est.
          </p>
        </div>
      </div>

      {/* Location Card */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info-lightest text-info-dark">
          <MapPin className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-text-primary" title={location || undefined}>
            {location || "Remote"}
          </p>
          <p className="text-[11px] font-bold tracking-wider text-text-muted uppercase">
            Location
          </p>
        </div>
      </div>

      {/* Job Type Card */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent">
          <Briefcase className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-text-primary">
            {formatJobType(jobType)}
          </p>
          <p className="text-[11px] font-bold tracking-wider text-text-muted uppercase">
            Job Type
          </p>
        </div>
      </div>

      {/* Date Found Card */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
          <Calendar className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-text-primary">
            {relativeDate}
          </p>
          <p className="text-[11px] font-bold tracking-wider text-text-muted uppercase">
            Date Found
          </p>
        </div>
      </div>
    </div>
  );
}
