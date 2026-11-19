import { ExternalLink } from "lucide-react";

type Props = {
  company: string;
  externalUrl?: string | null;
};

export function ApplyNowButton({ company, externalUrl }: Props) {
  if (!externalUrl) {
    return (
      <button
        type="button"
        disabled
        className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-border bg-surface-secondary py-3.5 text-sm font-semibold text-text-muted opacity-60"
      >
        No direct application link available
      </button>
    );
  }

  return (
    <a
      href={externalUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3.5 text-sm font-semibold text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark focus:ring-2 focus:ring-accent focus:ring-offset-2"
    >
      <span>Apply Now at {company}</span>
      <ExternalLink className="h-4 w-4" />
    </a>
  );
}
