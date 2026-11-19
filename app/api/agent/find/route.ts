import { NextRequest, NextResponse } from "next/server";

import type { JobInsertPayload, ScoredAdzunaJob } from "@/agent/types";
import { discoverJobs } from "@/agent/adzuna";
import { createInsforgeServer } from "@/lib/insforge-server";
import { createPostHogServer } from "@/lib/posthog-server";

function formatSalary(min?: number, max?: number): string | null {
  if (!min && !max) return null;
  if (min && max) {
    return `$${Math.round(min / 1000)}k - $${Math.round(max / 1000)}k`;
  }
  if (min) return `$${Math.round(min / 1000)}k+`;
  return `Up to $${Math.round(max! / 1000)}k`;
}

function buildJobInsertPayloads(
  userId: string,
  runId: string,
  scoredJobs: ScoredAdzunaJob[],
): JobInsertPayload[] {
  return scoredJobs.map((sj) => ({
    user_id: userId,
    run_id: runId,
    source: "search" as const,
    source_url: sj.adzunaJob.redirect_url,
    external_apply_url: sj.adzunaJob.redirect_url,
    title: sj.adzunaJob.title,
    company: sj.adzunaJob.company.display_name,
    location: sj.adzunaJob.location.display_name,
    salary: formatSalary(sj.adzunaJob.salary_min, sj.adzunaJob.salary_max),
    job_type: sj.adzunaJob.contract_type || "fulltime",
    about_role: sj.adzunaJob.description,
    match_score: sj.scoring.matchScore,
    match_reason: sj.scoring.matchReason,
    matched_skills: sj.scoring.matchedSkills,
    missing_skills: sj.scoring.missingSkills,
    found_at: new Date().toISOString(),
  }));
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    // 1 — Parse and validate request body
    const body = await req.json();
    const jobTitle = typeof body.jobTitle === "string" ? body.jobTitle.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";

    if (!jobTitle) {
      return NextResponse.json(
        { success: false, error: "Job title is required." },
        { status: 400 },
      );
    }

    // 2 — Authenticate user
    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();

    if (authError || !authData.user) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 },
      );
    }

    const userId = authData.user.id;

    // 3 — Load user profile for scoring
    const { data: profile, error: profileError } = await insforge.database
      .from("profiles")
      .select(
        "id, current_title, experience_level, years_experience, skills, industries, work_experience, job_titles_seeking",
      )
      .eq("id", userId)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json(
        {
          success: false,
          error: "Profile not found. Please complete your profile first.",
        },
        { status: 404 },
      );
    }

    // 4 — Create agent_run record
    const { data: agentRun, error: runError } = await insforge.database
      .from("agent_runs")
      .insert([
        {
          user_id: userId,
          status: "running",
          job_title_searched: jobTitle,
          location_searched: location || "Anywhere",
          jobs_found: 0,
          started_at: new Date().toISOString(),
        },
      ])
      .select()
      .maybeSingle();

    if (runError || !agentRun) {
      console.error("[agent/find] Failed to create agent_run:", runError);
      return NextResponse.json(
        { success: false, error: "Failed to start job search." },
        { status: 500 },
      );
    }

    const runId: string = agentRun.id;

    // 5 — Fire PostHog job_search_started event
    const posthog = createPostHogServer();
    if (posthog) {
      posthog.capture({
        distinctId: userId,
        event: "job_search_started",
        properties: { userId, jobTitle, location },
      });
    }

    // 6 — Run discovery agent (Adzuna fetch + AI scoring)
    const scoringProfile = {
      id: profile.id,
      current_title: profile.current_title,
      experience_level: profile.experience_level,
      years_experience: profile.years_experience,
      skills: profile.skills || [],
      industries: profile.industries || [],
      work_experience: Array.isArray(profile.work_experience)
        ? profile.work_experience.map(
            (exp: { company?: string; title?: string; responsibilities?: string }) => ({
              company: exp.company || "",
              title: exp.title || "",
              responsibilities: exp.responsibilities || "",
            }),
          )
        : [],
      job_titles_seeking: profile.job_titles_seeking || [],
    };

    const discovery = await discoverJobs(jobTitle, location, scoringProfile);

    if (!discovery.success || !discovery.scoredJobs) {
      // Update agent_run as failed
      await insforge.database
        .from("agent_runs")
        .update({
          status: "failed",
          completed_at: new Date().toISOString(),
        })
        .eq("id", runId)
        .eq("user_id", userId);

      // Log error to agent_logs
      await insforge.database.from("agent_logs").insert([
        {
          run_id: runId,
          user_id: userId,
          message: `Job discovery failed: ${discovery.error || "Unknown error"}`,
          level: "error",
        },
      ]);

      if (posthog) await posthog.shutdown();

      return NextResponse.json(
        {
          success: false,
          error:
            discovery.error || "Job search failed. Please try again.",
        },
        { status: 500 },
      );
    }

    // 7 — Insert scored jobs into DB
    const jobPayloads = buildJobInsertPayloads(
      userId,
      runId,
      discovery.scoredJobs,
    );

    if (jobPayloads.length > 0) {
      const { error: insertError } = await insforge.database
        .from("jobs")
        .insert(jobPayloads);

      if (insertError) {
        console.error("[agent/find] Failed to insert jobs:", insertError);
        // Log but don't fail — the discovery still succeeded
        await insforge.database.from("agent_logs").insert([
          {
            run_id: runId,
            user_id: userId,
            message: `DB insert error: ${insertError.message}`,
            level: "warning",
          },
        ]);
      }
    }

    // 8 — Fire PostHog job_found events
    if (posthog) {
      for (const sj of discovery.scoredJobs) {
        posthog.capture({
          distinctId: userId,
          event: "job_found",
          properties: {
            userId,
            source: "search",
            matchScore: sj.scoring.matchScore,
          },
        });
      }
    }

    // 9 — Update agent_run as completed
    await insforge.database
      .from("agent_runs")
      .update({
        status: "completed",
        jobs_found: discovery.totalFound,
        completed_at: new Date().toISOString(),
      })
      .eq("id", runId)
      .eq("user_id", userId);

    // 10 — Log success
    await insforge.database.from("agent_logs").insert([
      {
        run_id: runId,
        user_id: userId,
        message: `Found ${discovery.totalFound} jobs (${discovery.strongMatches} strong matches) for "${jobTitle}" ${location ? `in ${location}` : ""}`.trim(),
        level: "success",
      },
    ]);

    // 11 — Flush PostHog
    if (posthog) await posthog.shutdown();

    // 12 — Fetch the user's jobs from DB (all jobs, not just this run)
    const { data: allJobs, error: fetchError } = await insforge.database
      .from("jobs")
      .select("*")
      .eq("user_id", userId)
      .order("found_at", { ascending: false });

    if (fetchError) {
      console.error("[agent/find] Failed to fetch jobs after insert:", fetchError);
    }

    return NextResponse.json({
      success: true,
      data: {
        totalFound: discovery.totalFound ?? 0,
        strongMatches: discovery.strongMatches ?? 0,
        jobs: allJobs || [],
        runId,
      },
    });
  } catch (error) {
    console.error("[agent/find] Unhandled error:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 },
    );
  }
}
