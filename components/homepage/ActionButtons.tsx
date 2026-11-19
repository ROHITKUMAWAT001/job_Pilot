import Link from "next/link";

type ActionButtonsProps = {
  isAuthenticated: boolean;
};

export function ActionButtons({ isAuthenticated }: ActionButtonsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Link
        href={isAuthenticated ? "/dashboard" : "/login"}
        className="rounded-md bg-overlay px-4 py-2 text-sm font-medium text-surface transition-colors hover:bg-overlay-dark"
      >
        {isAuthenticated ? "Open Dashboard" : "Get Started"}{" "}
        <span aria-hidden="true">→</span>
      </Link>
      <Link
        href={isAuthenticated ? "/find-jobs" : "/login"}
        className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
      >
        {isAuthenticated ? "Find Jobs" : "Find Your First Match"}
      </Link>
    </div>
  );
}
