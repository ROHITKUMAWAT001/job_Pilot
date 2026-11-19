import { ActionButtons } from "@/components/homepage/ActionButtons";

type HeroProps = {
  isAuthenticated: boolean;
};

export function Hero({ isAuthenticated }: HeroProps) {
  return (
    <section className="border-b border-border bg-accent-muted px-6 py-20 text-center md:py-24">
      <div className="mx-auto max-w-3xl">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          {isAuthenticated ? "Welcome back" : "Your job search, upgraded"}
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] text-text-slate md:text-6xl">
          Job hunting is hard.
          <br />
          Your tools shouldn&apos;t be.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-text-secondary md:text-base">
          {isAuthenticated
            ? "Pick up where you left off. Review your matches, research companies, and plan your next application."
            : "Stop applying blind. JobPilot finds the jobs, researches the companies, and gives you everything you need to stand out."}
        </p>
        <div className="mt-7">
          <ActionButtons isAuthenticated={isAuthenticated} />
        </div>
      </div>
    </section>
  );
}
