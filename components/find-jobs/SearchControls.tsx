"use client";

import { Search, Sparkles, Loader2 } from "lucide-react";

type Props = {
  jobTitle: string;
  onJobTitleChange: (value: string) => void;
  location: string;
  onLocationChange: (value: string) => void;
  onSearch: () => void;
  isSearching: boolean;
  bannerMessage: string | null;
};

export function SearchControls({
  jobTitle,
  onJobTitleChange,
  location,
  onLocationChange,
  onSearch,
  isSearching,
  bannerMessage,
}: Props) {
  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();
    if (!isSearching) onSearch();
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-secondary">
            Job Title
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => onJobTitleChange(e.target.value)}
              placeholder="Frontend Engineer"
              disabled={isSearching}
              className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-60"
            />
          </div>
        </div>

        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-text-secondary">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            placeholder="Remote, New York..."
            disabled={isSearching}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={isSearching || !jobTitle.trim()}
          className="flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSearching ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Find Jobs
            </>
          )}
        </button>
      </form>

      {bannerMessage && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-success-lightest px-4 py-2.5 text-sm font-medium text-success-foreground">
          <Sparkles className="h-4 w-4 text-success" />
          {bannerMessage}
        </div>
      )}
    </div>
  );
}
