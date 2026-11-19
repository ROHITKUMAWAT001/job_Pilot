"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Layers,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

import type { CompanyResearchDossier } from "@/agent/types";

type Props = {
  jobId: string;
  companyName: string;
  existingResearch?: CompanyResearchDossier | Record<string, unknown> | null;
};

export function CompanyResearchCard({
  jobId,
  companyName,
  existingResearch,
}: Props) {
  const router = useRouter();
  const [dossier, setDossier] = useState<CompanyResearchDossier | null>(
    (existingResearch as CompanyResearchDossier) || null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRunResearch = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/agent/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Company research failed to run.");
      }

      setDossier(data.dossier);
      router.refresh();
    } catch (err) {
      console.error("[CompanyResearchCard] Error:", err);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while researching the company.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-accent" />
          <h2 className="text-base font-semibold text-text-primary">
            Company Research
          </h2>
          {dossier && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-semibold text-accent">
              <Sparkles className="h-3 w-3" />
              Tailored Dossier
            </span>
          )}
        </div>

        <div>
          {dossier ? (
            <button
              type="button"
              onClick={handleRunResearch}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                  Researching...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5 text-text-muted" />
                  Re-run Research
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRunResearch}
              disabled={isLoading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Researching...
                </>
              ) : (
                <>
                  <Search className="h-3.5 w-3.5" />
                  Research Company
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {errorMessage && (
        <div className="rounded-lg border border-border bg-surface-secondary px-4 py-3 text-xs font-medium text-text-primary">
          <span className="font-semibold text-accent">Notice: </span>
          {errorMessage}
        </div>
      )}

      {/* Loading state indicator */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface-secondary py-10 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <h4 className="mt-3 text-sm font-semibold text-text-primary">
            Researching {companyName}...
          </h4>
          <p className="mt-1 max-w-md text-xs text-text-secondary">
            Browsing public web pages, identifying tech stack &amp; culture, and
            synthesizing a tailored briefing for your profile.
          </p>
        </div>
      )}

      {/* Empty State */}
      {!dossier && !isLoading && (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface-secondary text-text-muted">
            <Building2 className="h-6 w-6 text-text-secondary" />
          </div>
          <h3 className="text-sm font-semibold text-text-primary">
            No research yet
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-text-muted">
            Click &ldquo;Research Company&rdquo; to let the AI browse{" "}
            <span className="font-medium text-text-secondary">{companyName}</span>
            &rsquo;s public pages and build a tailored dossier for this role.
          </p>
        </div>
      )}

      {/* Populated Dossier (All 9 Fields) */}
      {dossier && !isLoading && (
        <div className="space-y-6 pt-1">
          {/* 1. Company Overview */}
          {dossier.companyOverview && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Company Overview
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {dossier.companyOverview}
              </p>
            </div>
          )}

          {/* 2. Tech Stack */}
          {dossier.techStack && dossier.techStack.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
                <Layers className="h-3.5 w-3.5" />
                <span>Tech Stack</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {dossier.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-xs font-medium text-text-primary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 3. Why This Role */}
          {dossier.whyThisRole && (
            <div className="rounded-xl border border-border bg-surface-secondary p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Why This Role Exists
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-text-primary">
                {dossier.whyThisRole}
              </p>
            </div>
          )}

          {/* 4. Your Edge (Highlight Card) */}
          {dossier.yourEdge && dossier.yourEdge.length > 0 && (
            <div className="rounded-xl border border-accent/20 bg-accent-muted p-4">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-accent" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Your Strategic Edge
                </h3>
              </div>
              <ul className="mt-3 space-y-2">
                {dossier.yourEdge.map((edge, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-text-primary">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                    <span className="leading-relaxed">{edge}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 5. Gaps to Address */}
          {dossier.gapsToAddress && dossier.gapsToAddress.length > 0 && (
            <div className="rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-text-secondary" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Skill Gaps &amp; Framing Strategy
                </h3>
              </div>
              <ul className="mt-3 space-y-2">
                {dossier.gapsToAddress.map((gap, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-text-secondary">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="leading-relaxed">{gap}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Two-column layout for Culture & Interview Prep */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* 6. Culture */}
            {dossier.culture && dossier.culture.length > 0 && (
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-accent" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Culture &amp; Values
                  </h3>
                </div>
                <ul className="mt-3 space-y-2">
                  {dossier.culture.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-text-secondary">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-border-muted" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 7. Interview Prep */}
            {dossier.interviewPrep && dossier.interviewPrep.length > 0 && (
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-accent" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Interview Preparation
                  </h3>
                </div>
                <ul className="mt-3 space-y-2">
                  {dossier.interviewPrep.map((prep, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-text-secondary">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-border-muted" />
                      <span className="leading-relaxed">{prep}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 8. Smart Questions to Ask */}
          {dossier.smartQuestions && dossier.smartQuestions.length > 0 && (
            <div className="rounded-xl border border-border bg-surface-secondary p-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-accent" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Smart Questions to Ask in the Interview
                </h3>
              </div>
              <ul className="mt-3 space-y-2">
                {dossier.smartQuestions.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-text-primary">
                    <span className="mt-0.5 font-semibold text-accent">{idx + 1}.</span>
                    <span className="leading-relaxed">{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 9. Sources */}
          {dossier.sources && dossier.sources.length > 0 && (
            <div className="border-t border-border pt-3">
              <span className="text-[11px] font-medium text-text-muted">
                Researched Sources:
              </span>
              <div className="mt-1 flex flex-wrap gap-2">
                {dossier.sources.map((src, idx) => {
                  let hostname: string | null = null;
                  let href: string | null = null;
                  try {
                    const url = new URL(src);
                    if (url.protocol === "http:" || url.protocol === "https:") {
                      hostname = url.hostname;
                      href = url.toString();
                    }
                  } catch {
                    hostname = null;
                  }
                  if (!hostname || !href) {
                    return null;
                  }
                  return (
                    <a
                      key={idx}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline"
                    >
                      <span>{hostname}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
