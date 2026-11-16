import { createRefreshAuthRouter } from "@insforge/sdk/ssr";
import { NextResponse } from "next/server";

const refreshRouter = createRefreshAuthRouter();

export async function POST(request: Request): Promise<Response> {
  try {
    return await refreshRouter.POST(request);
  } catch {
    console.error("[api/auth/refresh] Session refresh failed");
    return NextResponse.json(
      { success: false, error: "Unable to refresh your session" },
      { status: 500 },
    );
  }
}
