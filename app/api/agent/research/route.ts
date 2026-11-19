import { NextRequest, NextResponse } from "next/server";

import { researchCompany } from "@/agent/research";
import { createInsforgeServer } from "@/lib/insforge-server";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json();
    const jobId = typeof body.jobId === "string" ? body.jobId.trim() : "";

    if (!UUID_PATTERN.test(jobId)) {
      return NextResponse.json(
        { success: false, error: "A valid jobId is required." },
        { status: 400 },
      );
    }

    const insforge = await createInsforgeServer();
    const { data: authData, error: authError } =
      await insforge.auth.getCurrentUser();

    if (authError || !authData?.user) {
      return NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 },
      );
    }

    const userId = authData.user.id;

    const result = await researchCompany(jobId, userId);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Company research failed." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      dossier: result.dossier,
    });
  } catch (err) {
    console.error("[api/agent/research] Unexpected error:", err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "An unexpected error occurred during company research.",
      },
      { status: 500 },
    );
  }
}
