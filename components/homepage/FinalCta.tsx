import { ActionButtons } from "@/components/homepage/ActionButtons";

type FinalCtaProps = {
  isAuthenticated: boolean;
};

export function FinalCta({ isAuthenticated }: FinalCtaProps) {
  return (
    <section className="border-b border-border bg-accent-muted px-6 py-20 text-center md:py-24">
      <h2 className="mx-auto max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.03em] text-text-slate md:text-5xl">
        {isAuthenticated
          ? "Keep your job search moving"
          : "Your next job search can feel a lot less overwhelming"}
      </h2>
      <p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-text-secondary">
        {isAuthenticated
          ? "Review your latest matches, research companies, and return to the roles that fit."
          : "Set up your profile, upload your resume, and start finding matches in minutes."}
      </p>
      <div className="mt-7">
        <ActionButtons isAuthenticated={isAuthenticated} />
      </div>
    </section>
  );
}
