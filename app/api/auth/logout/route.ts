import { createAuthActions } from "@insforge/sdk/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  flushPostHogLogs,
  posthogLogLogger,
  SeverityNumber,
} from "@/lib/posthog-logs";

export async function POST(request: NextRequest): Promise<Response> {
  const response = NextResponse.json({ success: true });
  const auth = createAuthActions({
    requestCookies: request.cookies,
    responseCookies: response.cookies,
  });

  try {
    const { error } = await auth.signOut();

    if (error) {
      posthogLogLogger?.emit({
        body: "Logout request failed",
        severityNumber: SeverityNumber.WARN,
      });
      await flushPostHogLogs();
      console.error("[api/auth/logout] Logout failed");
      return NextResponse.json(
        { success: false, error: "Unable to sign out" },
        { status: 500 },
      );
    }
  } catch {
    posthogLogLogger?.emit({
      body: "Logout request failed",
      severityNumber: SeverityNumber.WARN,
    });
    await flushPostHogLogs();
    console.error("[api/auth/logout] Logout failed");
    return NextResponse.json(
      { success: false, error: "Unable to sign out" },
      { status: 500 },
    );
  }

  posthogLogLogger?.emit({
    body: "Logout request completed",
    severityNumber: SeverityNumber.INFO,
  });
  await flushPostHogLogs();

  return response;
}
