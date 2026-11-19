import Link from "next/link";
import { Building2 } from "lucide-react";

import { MatchScoreBar } from "@/components/find-jobs/MatchScoreBar";
import { formatRelativeDate } from "@/lib/utils";

export type JobListItem = {
  id: string;
  company: string;
  title: string;
  matchScore: number;
  salary: string | null;
  source: "search" | "url";
  foundAt: Date;
  location: string | null;
};

type Props = {
  jobs: JobListItem[];
};

export function JobsTable({ jobs }: Props) {
  if (jobs.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-text-muted">
        No jobs match your filters. Try adjusting your search criteria.
      </div>
    );
  }

  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full min-w-[700px]">
        <thead>
          <tr className="border-b border-border">
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-text-secondary">
              Company
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-text-secondary">
              Role
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-text-secondary">
              Match Score
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-text-secondary">
              Salary Est.
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-text-secondary">
              Source
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-text-secondary">
              Date Found
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr
              key={job.id}
              className="border-b border-border transition-colors hover:bg-surface-secondary"
            >
              <td className="py-4 pr-4">
                <Link
                  href={`/find-jobs/${job.id}`}
                  className="flex items-center gap-3 group"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-tertiary transition-colors group-hover:bg-accent-light/40">
                    <Building2 className="h-4 w-4 text-text-muted group-hover:text-accent" />
                  </div>
                  <span className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors">
                    {job.company}
                  </span>
                </Link>
              </td>
              <td className="py-4 pr-4 text-sm text-text-primary">
                <Link
                  href={`/find-jobs/${job.id}`}
                  className="hover:text-accent transition-colors font-medium"
                >
                  {job.title}
                </Link>
              </td>
              <td className="py-4 pr-4">
                <MatchScoreBar score={job.matchScore} />
              </td>
              <td className="py-4 pr-4 text-sm text-text-primary">
                {job.salary || "—"}
              </td>
              <td className="py-4 pr-4">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    job.source === "search"
                      ? "bg-info-lightest text-info-foreground"
                      : "bg-accent-muted text-accent"
                  }`}
                >
                  {job.source === "search" ? "Search" : "URL"}
                </span>
              </td>
              <td className="py-4 text-sm text-text-muted">
                {formatRelativeDate(job.foundAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
