"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";

type PostHogIdentifyProps = {
  email: string;
  name?: string;
  userId: string;
};

export function PostHogIdentify({
  email,
  name,
  userId,
}: PostHogIdentifyProps) {
  const identifiedUserId = useRef<string | null>(null);

  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
      !process.env.NEXT_PUBLIC_POSTHOG_HOST ||
      identifiedUserId.current === userId
    ) {
      return;
    }

    if (identifiedUserId.current) {
      posthog.reset();
    }

    posthog.identify(userId, {
      email,
      ...(name ? { name } : {}),
    });
    identifiedUserId.current = userId;
  }, [email, name, userId]);

  return null;
}

export function LogoutButton() {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleLogout(): Promise<void> {
    setHasError(false);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });

      if (!response.ok) {
        setHasError(true);
        return;
      }

      if (
        process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN &&
        process.env.NEXT_PUBLIC_POSTHOG_HOST
      ) {
        posthog.reset();
      }
      router.replace("/login");
    } catch {
      console.error("[LogoutButton] Sign out failed");
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {hasError ? (
        <span className="text-xs text-error" role="status">
          Unable to sign out
        </span>
      ) : null}
      <button
        className="rounded-md bg-overlay px-4 py-2 text-xs font-medium text-surface transition-colors hover:bg-overlay-dark disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isLoading}
        onClick={handleLogout}
        type="button"
      >
        {isLoading ? "Signing out..." : "Sign out"}
      </button>
    </div>
  );
}
