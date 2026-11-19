"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, FileText, Loader2, Sparkles } from "lucide-react";

import { expandJobDescription } from "@/actions/jobs";

type Props = {
  jobId: string;
  companyName: string;
  aboutRole: string | null;
  responsibilities?: string[] | null;
  requirements?: string[] | null;
  niceToHave?: string[] | null;
  externalUrl?: string | null;
};

// Formats unstructured inline headers (e.g. "Must Have: ... Nice to Have: ...") into readable blocks
function formatTextBlocks(raw: string): string[] {
  if (!raw) return [];

  // Split on common inline section headers if present
  const sectionDelimiters = /(?=(?:Must Have|Nice to Have|Key Requirements|Qualifications|Interview|Team is|Responsibilities|About the Role):)/i;
  const parts = raw.split(sectionDelimiters).map((s) => s.trim()).filter(Boolean);

  return parts.length > 1 ? parts : [raw];
}

export function JobDescriptionCard({
  jobId,
  companyName,
  aboutRole,
  responsibilities = [],
  requirements = [],
  niceToHave = [],
  externalUrl,
}: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Local structured state if user triggers AI completion
  const [localResponsibilities, setLocalResponsibilities] = useState<string[] | null>(
    responsibilities && responsibilities.length > 0 ? responsibilities : null,
  );
  const [localRequirements, setLocalRequirements] = useState<string[] | null>(
    requirements && requirements.length > 0 ? requirements : null,
  );
  const [localNiceToHave, setLocalNiceToHave] = useState<string[] | null>(
    niceToHave && niceToHave.length > 0 ? niceToHave : null,
  );
  const [localAboutRole, setLocalAboutRole] = useState<string | null>(aboutRole);

  const trimmedText = (localAboutRole || "").trim();
  const isTruncated = trimmedText.endsWith("...") || trimmedText.endsWith("…");
  const isLongText = trimmedText.length > 300;

  const handleSynthesizeDetails = async () => {
    setIsSynthesizing(true);
    setErrorMessage(null);

    const res = await expandJobDescription(jobId);
    if (res.success && res.data) {
      setLocalAboutRole(res.data.aboutRole);
      setLocalResponsibilities(res.data.responsibilities);
      setLocalRequirements(res.data.requirements);
      setLocalNiceToHave(res.data.niceToHave);
      setIsExpanded(true);
    } else {
      setErrorMessage(res.error || "Failed to generate detailed breakdown.");
    }

    setIsSynthesizing(false);
  };

  const paragraphs = formatTextBlocks(trimmedText);
  const hasStructuredLists =
    Boolean(localResponsibilities && localResponsibilities.length > 0) ||
    Boolean(localRequirements && localRequirements.length > 0);

  return (
    <div className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-text-secondary" />
          <h2 className="text-base font-semibold text-text-primary">
            Job Description
          </h2>
          {isTruncated && !hasStructuredLists && (
            <span className="rounded-full border border-warning/20 bg-warning/10 px-2.5 py-0.5 text-[11px] font-medium text-warning">
              Preview Snippet
            </span>
          )}
        </div>

        {/* AI Structuring CTA if structured bullets are not yet generated */}
        {!hasStructuredLists && (
          <button
            type="button"
            onClick={handleSynthesizeDetails}
            disabled={isSynthesizing}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-accent/20 bg-accent-muted px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSynthesizing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Synthesizing Full Spec...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Expand Full Role Breakdown with AI
              </>
            )}
          </button>
        )}
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-error/20 bg-error/5 px-4 py-2.5 text-xs text-error">
          {errorMessage}
        </div>
      )}

      {/* Description Content */}
      <div className="space-y-4 text-sm leading-relaxed text-text-dark">
        {paragraphs.length > 0 ? (
          <div className="space-y-2.5">
            {paragraphs.map((p, idx) => {
              // If collapsed and longer than first paragraph, hide remaining
              if (!isExpanded && isLongText && idx > 0) return null;

              return (
                <p key={idx} className="whitespace-pre-line">
                  {p}
                </p>
              );
            })}
          </div>
        ) : (
          <p className="text-text-muted italic">
            No detailed job description provided.
          </p>
        )}

        {/* Collapsible Toggle for Long Snippets */}
        {isLongText && paragraphs.length > 1 && (
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent transition-colors hover:underline"
          >
            {isExpanded ? (
              <>
                Show less <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Show full preview text <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        )}

        {/* Responsibilities list if populated */}
        {localResponsibilities && localResponsibilities.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-border">
            <h3 className="font-semibold text-text-primary text-sm">
              Key Responsibilities:
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-text-dark">
              {localResponsibilities.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Requirements list if populated */}
        {localRequirements && localRequirements.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-border">
            <h3 className="font-semibold text-text-primary text-sm">
              Core Requirements:
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-text-dark">
              {localRequirements.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Nice to Have list if populated */}
        {localNiceToHave && localNiceToHave.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-border">
            <h3 className="font-semibold text-text-primary text-sm">
              Nice to Have:
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-text-dark">
              {localNiceToHave.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Truncated Snippet Notice & External Job Post Link */}
      {isTruncated && externalUrl && (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-secondary p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-text-primary">
              Full description continues on source listing
            </p>
            <p className="text-xs text-text-secondary">
              Adzuna provided an excerpt for this listing. View the original post at{" "}
              <span className="font-medium text-text-primary">{companyName}</span> for complete details.
            </p>
          </div>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text-primary shadow-sm transition-colors hover:bg-surface-tertiary"
          >
            <span>View Full Post</span>
            <ExternalLink className="h-3.5 w-3.5 text-text-secondary" />
          </a>
        </div>
      )}
    </div>
  );
}
