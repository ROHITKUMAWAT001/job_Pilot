import { redirect } from "next/navigation";
import { connection } from "next/server";

import { createInsforgeServer } from "@/lib/insforge-server";

export async function requireAuthenticatedUser(): Promise<void> {
  await connection();

  const insforge = await createInsforgeServer();
  const { data, error } = await insforge.auth.getCurrentUser();

  if (error || !data.user) {
    redirect("/login");
  }
}
