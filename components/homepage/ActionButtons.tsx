import Link from "next/link";

export function ActionButtons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Link
        href="/login"
        className="rounded-md bg-overlay px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-overlay-dark"
      >
        Get Started <span aria-hidden="true">→</span>
      </Link>
      <Link
        href="/login"
        className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
      >
        Find Your First Match
      </Link>
    </div>
  );
}
