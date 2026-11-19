import { Search, ChevronDown } from "lucide-react";

import { MATCH_THRESHOLD } from "@/lib/utils";

type MatchFilter = "all" | "high" | "low";
type SortOption = "match_score" | "newest" | "oldest";

type Props = {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  matchFilter: MatchFilter;
  onMatchFilterChange: (value: MatchFilter) => void;
  sortBy: SortOption;
  onSortByChange: (value: SortOption) => void;
};

export type { MatchFilter, SortOption };

export function JobFilters({
  searchText,
  onSearchTextChange,
  matchFilter,
  onMatchFilterChange,
  sortBy,
  onSortByChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={searchText}
          onChange={(e) => onSearchTextChange(e.target.value)}
          placeholder="Filter by company or role..."
          className="w-full rounded-lg border border-border bg-surface py-2 pl-10 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        />
      </div>

      <div className="relative">
        <select
          value={matchFilter}
          onChange={(e) => onMatchFilterChange(e.target.value as MatchFilter)}
          className="appearance-none rounded-lg border border-border bg-surface py-2 pl-3 pr-9 text-sm font-medium text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="all">All Matches</option>
          <option value="high">High Match (≥{MATCH_THRESHOLD}%)</option>
          <option value="low">Low Match (&lt;{MATCH_THRESHOLD}%)</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
      </div>

      <div className="relative">
        <select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as SortOption)}
          className="appearance-none rounded-lg border border-border bg-surface py-2 pl-3 pr-9 text-sm font-medium text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="match_score">Match Score</option>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
      </div>
    </div>
  );
}
