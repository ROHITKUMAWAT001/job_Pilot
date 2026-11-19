import { Check, X } from "lucide-react";

type Props = {
  matchedSkills: string[];
  missingSkills: string[];
};

export function SkillsComparisonCard({
  matchedSkills = [],
  missingSkills = [],
}: Props) {
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-xs font-bold tracking-wider text-text-secondary uppercase">
        Required Skills vs Your Profile
      </h2>

      {/* Matched skills — You have */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-text-muted">You have</p>
        <div className="flex flex-wrap gap-2">
          {matchedSkills.length > 0 ? (
            matchedSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full border border-success/20 bg-success-lightest px-3 py-1 text-xs font-medium text-success-foreground"
              >
                <Check className="h-3 w-3 stroke-[2.5]" />
                {skill}
              </span>
            ))
          ) : (
            <span className="text-xs text-text-muted italic">
              No directly matched skills identified.
            </span>
          )}
        </div>
      </div>

      {/* Gap skills */}
      <div className="space-y-2 pt-1">
        <p className="text-xs font-medium text-text-muted">Gap skills</p>
        <div className="flex flex-wrap gap-2">
          {missingSkills.length > 0 ? (
            missingSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent-muted px-3 py-1 text-xs font-medium text-accent"
              >
                <X className="h-3 w-3 stroke-[2.5]" />
                {skill}
              </span>
            ))
          ) : (
            <span className="text-xs text-text-muted italic">
              No skill gaps detected. You meet all listed requirements!
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
