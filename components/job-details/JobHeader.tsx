import { Building2, ExternalLink } from "lucide-react";

type Props = {
  title: string;
  company: string;
  matchScore: number;
  externalUrl?: string | null;
};

export function JobHeader({
  title,
  company,
  matchScore,
  externalUrl,
}: Props) {
  const targetUrl = externalUrl || "#";

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-secondary text-text-muted">
          <Building2 className="h-7 w-7 text-text-secondary" />
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-text-primary sm:text-2xl">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-text-secondary">{company}</span>
            <span className="text-text-muted">•</span>
            <span className="inline-flex items-center rounded-full border border-success/20 bg-success-lightest px-2.5 py-0.5 text-xs font-semibold text-success">
              {matchScore}% Match Score
            </span>
          </div>
        </div>
      </div>

      {externalUrl ? (
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary shadow-sm transition-colors hover:bg-surface-secondary"
        >
          <ExternalLink className="h-4 w-4 text-text-secondary" />
          View Job Post
        </a>
      ) : (
        <button
          type="button"
          disabled
          className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-muted opacity-60"
        >
          <ExternalLink className="h-4 w-4 text-text-muted" />
          No External Link
        </button>
      )}
    </div>
  );
}
