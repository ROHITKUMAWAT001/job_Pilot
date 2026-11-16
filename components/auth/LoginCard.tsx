"use client";

import { Logo } from "@/components/layout/Logo";

type LoginCardProps = {
  hasOAuthError: boolean;
};

const providers = [
  {
    label: "Continue with Google",
    href: "/api/auth/google",
    icon: "G",
  },
  {
    label: "Continue with GitHub",
    href: "/api/auth/github",
    icon: "GH",
  },
];

export function LoginCard({ hasOAuthError }: LoginCardProps) {
  return (
    <section className="grid w-full max-w-6xl overflow-hidden rounded-xl border border-border bg-surface shadow-sm md:grid-cols-2">
      <div className="flex min-h-96 flex-col bg-surface-secondary p-8 md:min-h-140 md:p-10">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-2 py-1 text-xs text-text-secondary">
          <span aria-hidden="true" className="text-accent">
            ◉
          </span>
          OAuth secured by InsForge
        </span>

        <div className="mt-8 max-w-md space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight text-text-primary md:text-5xl md:leading-none">
            Sign in and let the agent prep your next application.
          </h1>
          <p className="text-sm leading-6 text-text-secondary">
            Connect with Google or GitHub to start building your profile,
            matching jobs, and creating tailored application materials.
          </p>
        </div>

        <p className="mt-auto pt-8 text-xs text-text-secondary">
          New users are routed to profile setup after sign-in.
        </p>
      </div>

      <div className="flex items-center bg-surface p-8 md:p-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-text-secondary">Welcome to</p>
            <Logo />
            <p className="pt-1 text-xs text-text-secondary">
              Choose your preferred provider to continue.
            </p>
          </div>

          {hasOAuthError ? (
            <p className="rounded-md border border-border bg-surface-secondary px-3 py-2 text-sm text-text-secondary">
              We couldn’t start sign-in. Please try again in a moment.
            </p>
          ) : null}

          <div className="space-y-2">
            {providers.map((provider) => (
              <a
                key={provider.href}
                className="flex w-full items-center justify-center gap-3 rounded-md border border-border bg-surface px-4 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
                href={provider.href}
              >
                <span aria-hidden="true" className="text-accent">
                  {provider.icon}
                </span>
                {provider.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
