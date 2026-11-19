import type { JobRow } from "@/agent/types";
import { FindJobsContent } from "@/components/find-jobs/FindJobsContent";
import { Navbar } from "@/components/layout/Navbar";
import { createInsforgeServer } from "@/lib/insforge-server";
import { requireAuthenticatedUser } from "@/lib/require-auth";

export const instant = false;

export default async function FindJobsPage() {
  await requireAuthenticatedUser();

  const insforge = await createInsforgeServer();
  const { data: authData } = await insforge.auth.getCurrentUser();
  const userId = authData?.user?.id;

  const { data: jobs, error } = userId
    ? await insforge.database
        .from("jobs")
        .select("*")
        .eq("user_id", userId)
        .order("found_at", { ascending: false })
    : { data: [], error: null };

  if (error) {
    console.error("[FindJobsPage] Failed to fetch jobs:", error);
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar showLogout />
      <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        <FindJobsContent initialJobs={(jobs as JobRow[]) || []} />
      </section>
    </main>
  );
}
