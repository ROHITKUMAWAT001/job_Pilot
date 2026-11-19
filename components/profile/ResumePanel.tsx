"use client";

import { ChangeEvent, DragEvent, useRef } from "react";

type ResumePanelProps = {
  selectedFileName: string;
  existingResumeUrl: string | null;
  onFileSelected: (file: File | null) => void;
  onFileError: (message: string) => void;
  onExtract: () => void;
  isExtracting?: boolean;
  fileError?: string;
  onGenerate?: () => void;
  isGenerating?: boolean;
  isGenerated?: boolean;
};

export function ResumePanel({
  selectedFileName,
  existingResumeUrl,
  onFileSelected,
  onFileError,
  onExtract,
  isExtracting = false,
  fileError,
  onGenerate,
  isGenerating = false,
  isGenerated = false,
}: ResumePanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File | undefined): void {
    if (file?.type === "application/pdf" && file.size <= 5 * 1024 * 1024) {
      onFileSelected(file);
      onFileError("");
    } else if (file) {
      onFileSelected(null);
      onFileError(
        file.type !== "application/pdf"
          ? "Please choose a PDF resume."
          : "Resume files must be 5MB or smaller.",
      );
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    handleFile(event.target.files?.[0]);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    handleFile(event.dataTransfer.files[0]);
  }

  const hasResume = Boolean(selectedFileName || existingResumeUrl);

  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text-primary">Resume</h2>
      <p className="mt-1 text-sm text-text-secondary">
        Upload an existing resume to auto-fill the profile, or generate a new
        tailored one from your details below.
      </p>
      <div
        className="mt-4 flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-border-muted bg-surface-secondary p-6 text-center transition-colors hover:border-accent"
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-accent shadow-sm"
          onClick={() => inputRef.current?.click()}
          aria-label="Select resume PDF"
          disabled={isExtracting}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 16V4m0 0L8 8m4-4 4 4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
          </svg>
        </button>
        <p className="mt-3 max-w-full truncate text-sm font-semibold text-text-primary">
          {selectedFileName ||
            (existingResumeUrl
              ? isGenerated
                ? "New resume generated — choose a replacement if needed"
                : "Resume uploaded — choose a replacement if needed"
              : "Click to upload or drag and drop")}
        </p>
        <p className="mt-1 text-xs text-text-secondary">
          PDF format only. Maximum file size 5MB.
        </p>
        {fileError ? (
          <p className="mt-2 text-xs text-error" role="alert">
            {fileError}
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {existingResumeUrl ? (
            <a
              href="/api/resume/view"
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-accent shadow-sm transition-colors hover:bg-surface-secondary hover:text-accent-dark"
            >
              {isGenerated ? "View new resume" : "View uploaded resume"}
            </a>
          ) : null}
          <button
            type="button"
            className="rounded-md border border-border bg-surface px-4 py-2 text-xs font-medium text-text-primary shadow-sm transition-colors hover:bg-surface-secondary"
            onClick={() => inputRef.current?.click()}
            disabled={isExtracting}
          >
            {hasResume ? "Change Resume" : "Select Resume"}
          </button>
          {hasResume ? (
            <button
              type="button"
              onClick={onExtract}
              disabled={isExtracting}
              className="flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isExtracting ? (
                <>
                  <svg
                    className="h-3.5 w-3.5 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Extracting...</span>
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                  <span>Extract from Resume</span>
                </>
              )}
            </button>
          ) : null}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={handleChange}
        />
      </div>
      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-text-secondary">
          Need a fresh document based on the fields below?
        </p>
        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating || isExtracting}
          className="flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-xs font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? (
            <>
              <svg
                className="h-3.5 w-3.5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span>Generating Resume...</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">▧</span>
              <span>Generate Resume from Profile</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
