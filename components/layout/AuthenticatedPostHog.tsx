import type { ReactNode } from "react";

import { PostHogIdentify } from "@/components/layout/LogoutButton";
import { createInsforgeServer } from "@/lib/insforge-server";

export async function AuthenticatedPostHog(): Promise<ReactNode> {
  const insforge = await createInsforgeServer();
  const { data, error } = await insforge.auth.getCurrentUser();

  if (error || !data.user) {
    return null;
  }

  return (
    <PostHogIdentify
      email={data.user.email}
      name={data.user.profile?.name}
      userId={data.user.id}
    />
  );
}
