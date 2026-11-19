"use server";

import { revalidatePath } from "next/cache";

import { extractJobDetails } from "@/agent/extractor";
import { createInsforgeServer } from "@/lib/insforge-server";

export async function expandJobDescription(jobId: string) {
  try {
    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();

    if (authError || !authData?.user) {
      return { success: false, error: "Authentication required." };
    }

    const userId = authData.user.id;

    // Fetch the target job
    const { data: job, error: jobError } = await insforge.database
      .from("jobs")
      .select("*")
      .eq("id", jobId)
      .eq("user_id", userId)
      .maybeSingle();

    if (jobError || !job) {
      return { success: false, error: "Job record not found." };
    }

    // Extract structured details using AI
    const extracted = await extractJobDetails(
      job.title,
      job.company,
      job.about_role || "",
      job.matched_skills || [],
      job.missing_skills || [],
    );

    // Update job record with complete fields
    const { error: updateError } = await insforge.database
      .from("jobs")
      .update({
        about_role: extracted.aboutRole,
        responsibilities: extracted.responsibilities,
        requirements: extracted.requirements,
        nice_to_have: extracted.niceToHave,
      })
      .eq("id", jobId)
      .eq("user_id", userId);

    if (updateError) {
      console.error("[actions/jobs] Failed to update job description:", updateError);
      return { success: false, error: "Failed to update job record in database." };
    }

    revalidatePath(`/find-jobs/${jobId}`);
    return {
      success: true,
      data: extracted,
    };
  } catch (error) {
    console.error("[actions/jobs] expandJobDescription failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to structure job description.",
    };
  }
}
