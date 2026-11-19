"use client";

type CompletionIndicatorProps = {
  completion: number;
  missingFields: string[];
};

export function CompletionIndicator({
  completion,
  missingFields,
}: CompletionIndicatorProps) {
  const circumference = 2 * Math.PI * 45;
  const dashOffset = circumference - (completion / 100) * circumference;

  return (
    <section className="flex flex-col gap-6 rounded-xl border border-error/20 bg-surface p-6 shadow-sm md:flex-row md:items-center md:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-error text-xs font-bold text-error">
            !
          </span>
          <h1 className="text-base font-semibold text-text-primary">
            Profile needs attention
          </h1>
        </div>
        <p className="mt-2 max-w-xl text-sm leading-6 text-text-secondary">
          Complete the missing fields to improve your chance of getting
          tailored matches and generating quality resumes.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {missingFields.map((field) => (
            <span
              key={field}
              className="rounded-sm bg-error/10 px-2 py-1 text-[10px] font-semibold tracking-wide text-error"
            >
              {field}
            </span>
          ))}
        </div>
      </div>
      <div className="relative h-24 w-24 shrink-0 self-center md:mr-2">
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full -rotate-90"
          aria-label={`${completion}% profile completion`}
          role="img"
        >
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="var(--color-error-light)"
            strokeWidth="9"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="var(--color-error)"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            strokeWidth="9"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xl font-semibold text-text-primary">
          {completion}%
        </span>
      </div>
    </section>
  );
}
