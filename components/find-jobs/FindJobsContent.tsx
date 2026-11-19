"use client";

import { useState, useMemo, useCallback } from "react";

import type { JobRow } from "@/agent/types";
import { JobFilters } from "@/components/find-jobs/JobFilters";
import type { MatchFilter, SortOption } from "@/components/find-jobs/JobFilters";
import { JobsPagination } from "@/components/find-jobs/JobsPagination";
import { JobsTable } from "@/components/find-jobs/JobsTable";
import type { JobListItem } from "@/components/find-jobs/JobsTable";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { MATCH_THRESHOLD } from "@/lib/utils";

const JOBS_PER_PAGE = 20;

function jobRowToListItem(row: JobRow): JobListItem {
  return {
    id: row.id,
    company: row.company,
    title: row.title,
    matchScore: row.match_score,
    salary: row.salary,
    source: row.source,
    foundAt: new Date(row.found_at),
    location: row.location,
  };
}

type SearchState = "idle" | "searching" | "done" | "error";

type Props = {
  initialJobs?: JobRow[];
};

export function FindJobsContent({ initialJobs = [] }: Props) {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [searchText, setSearchText] = useState("");
  const [matchFilter, setMatchFilter] = useState<MatchFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("match_score");
  const [currentPage, setCurrentPage] = useState(1);

  const [jobs, setJobs] = useState<JobRow[]>(initialJobs);
  const [searchState, setSearchState] = useState<SearchState>("idle");
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSearch = useCallback(async () => {
    if (!jobTitle.trim()) return;

    setSearchState("searching");
    setBannerMessage(null);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/agent/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: jobTitle.trim(),
          location: location.trim(),
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setSearchState("error");
        setErrorMessage(json.error || "Search failed. Please try again.");
        return;
      }

      const returnedJobs: JobRow[] = json.data.jobs || [];
      const totalFound: number = json.data.totalFound || 0;
      const strongMatches: number = json.data.strongMatches || 0;

      setJobs((prev) => {
        const returnedIds = new Set(returnedJobs.map((j) => j.id));
        const remaining = prev.filter((j) => !returnedIds.has(j.id));
        return [...returnedJobs, ...remaining];
      });

      setSearchState("done");
      setCurrentPage(1);
      setBannerMessage(
        `Found ${totalFound} job${totalFound === 1 ? "" : "s"} and saved ${strongMatches} strong match${strongMatches === 1 ? "" : "es"}.`,
      );
    } catch (err) {
      console.error("[FindJobsContent] Search error:", err);
      setSearchState("error");
      setErrorMessage("Network error. Please check your connection and try again.");
    }
  }, [jobTitle, location]);

  const listItems = useMemo(() => jobs.map(jobRowToListItem), [jobs]);

  const filteredJobs = useMemo(() => {
    let items = [...listItems];

    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      items = items.filter(
        (j) =>
          j.company.toLowerCase().includes(q) ||
          j.title.toLowerCase().includes(q),
      );
    }

    if (matchFilter === "high") {
      items = items.filter((j) => j.matchScore >= MATCH_THRESHOLD);
    } else if (matchFilter === "low") {
      items = items.filter((j) => j.matchScore < MATCH_THRESHOLD);
    }

    items.sort((a, b) => {
      if (sortBy === "match_score") {
        if (b.matchScore !== a.matchScore) {
          return b.matchScore - a.matchScore;
        }
        return b.foundAt.getTime() - a.foundAt.getTime();
      }
      if (sortBy === "newest") {
        return b.foundAt.getTime() - a.foundAt.getTime();
      }
      return a.foundAt.getTime() - b.foundAt.getTime();
    });

    return items;
  }, [listItems, searchText, matchFilter, sortBy]);

  const totalPages = Math.ceil(filteredJobs.length / JOBS_PER_PAGE);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));
  const paginatedJobs = filteredJobs.slice(
    (safePage - 1) * JOBS_PER_PAGE,
    safePage * JOBS_PER_PAGE,
  );

  function handleSearchTextChange(value: string): void {
    setSearchText(value);
    setCurrentPage(1);
  }

  function handleMatchFilterChange(value: MatchFilter): void {
    setMatchFilter(value);
    setCurrentPage(1);
  }

  function handleSortByChange(value: SortOption): void {
    setSortBy(value);
    setCurrentPage(1);
  }

  return (
    <div className="space-y-6">
      <SearchControls
        jobTitle={jobTitle}
        onJobTitleChange={setJobTitle}
        location={location}
        onLocationChange={setLocation}
        onSearch={handleSearch}
        isSearching={searchState === "searching"}
        bannerMessage={bannerMessage}
      />

      {errorMessage && (
        <div className="rounded-lg border border-error/20 bg-error/5 px-4 py-3 text-sm text-error">
          {errorMessage}
        </div>
      )}

      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <JobFilters
          searchText={searchText}
          onSearchTextChange={handleSearchTextChange}
          matchFilter={matchFilter}
          onMatchFilterChange={handleMatchFilterChange}
          sortBy={sortBy}
          onSortByChange={handleSortByChange}
        />

        {jobs.length === 0 && searchState !== "searching" ? (
          <div className="py-16 text-center text-sm text-text-muted">
            No jobs discovered yet. Enter a job title above and click Find Jobs to discover matching positions.
          </div>
        ) : (
          <>
            <JobsTable jobs={paginatedJobs} />
            {filteredJobs.length > 0 && (
              <JobsPagination
                currentPage={safePage}
                totalPages={totalPages}
                totalResults={filteredJobs.length}
                pageSize={JOBS_PER_PAGE}
                onPageChange={setCurrentPage}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
