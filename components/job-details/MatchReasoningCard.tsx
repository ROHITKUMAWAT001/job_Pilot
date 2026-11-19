import { Sparkles } from "lucide-react";

type Props = {
  matchReason: string | null;
};

export function MatchReasoningCard({ matchReason }: Props) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-success-lightest text-success">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
        <h2 className="text-xs font-bold tracking-wider text-text-secondary uppercase">
          AI Match Reasoning
        </h2>
      </div>

      <p className="text-sm leading-relaxed text-text-dark">
        {matchReason ||
          "No AI match reasoning was generated for this job listing."}
      </p>
    </div>
  );
}
