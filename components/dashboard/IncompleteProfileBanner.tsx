"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, X } from "lucide-react";

interface IncompleteProfileBannerProps {
  isProfileComplete: boolean;
}

export function IncompleteProfileBanner({ isProfileComplete }: IncompleteProfileBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (isProfileComplete || dismissed) {
    return null;
  }

  return (
    <div className="relative mb-6 rounded-2xl border border-accent/20 bg-accent-muted p-4 sm:p-5 shadow-xs transition-all">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-full bg-accent/10 p-1.5 text-accent shrink-0">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-text-primary">
              Your profile is not yet complete
            </h4>
            <p className="mt-0.5 text-xs text-text-secondary">
              Upload your resume and set your target job preferences to boost your AI match accuracy and agent research.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-foreground shadow-xs hover:bg-accent-dark transition-colors"
          >
            <span>Complete Profile</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss banner"
            className="rounded-md p-1 text-text-muted hover:text-text-primary transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
