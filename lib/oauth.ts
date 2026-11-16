import { createAuthActions } from "@insforge/sdk/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  flushPostHogLogs,
  posthogLogLogger,
  SeverityNumber,
} from "@/lib/posthog-logs";

type OAuthProvider = "google" | "github";

const codeVerifierCookieName = "insforge_code_verifier";

function redirectToLogin(request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL("/login?error=oauth", request.url));
}

export async function startOAuth(
  provider: OAuthProvider,
  request: NextRequest,
): Promise<NextResponse> {
  const callbackUrl = new URL("/callback", request.url).toString();
  const response = NextResponse.next();
  const auth = createAuthActions({
    requestCookies: request.cookies,
    responseCookies: response.cookies,
  });

  try {
    const { data, error } = await auth.signInWithOAuth(provider, {
      redirectTo: callbackUrl,
      skipBrowserRedirect: true,
    });

    if (error || !data?.codeVerifier || !data.url) {
      posthogLogLogger?.emit({
        body: "OAuth login start failed",
        severityNumber: SeverityNumber.WARN,
        attributes: { auth_provider: provider },
      });
      await flushPostHogLogs();
      console.error("[lib/oauth] Unable to start OAuth login");
      return redirectToLogin(request);
    }

    const oauthResponse = NextResponse.redirect(new URL(data.url));
    oauthResponse.cookies.set(codeVerifierCookieName, data.codeVerifier, {
      httpOnly: true,
      maxAge: 600,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    posthogLogLogger?.emit({
      body: "OAuth login redirect created",
      severityNumber: SeverityNumber.INFO,
      attributes: { auth_provider: provider },
    });
    await flushPostHogLogs();

    return oauthResponse;
  } catch {
    posthogLogLogger?.emit({
      body: "OAuth login start failed",
      severityNumber: SeverityNumber.WARN,
      attributes: { auth_provider: provider },
    });
    await flushPostHogLogs();
    console.error("[lib/oauth] Unable to start OAuth login");
    return redirectToLogin(request);
  }
}

export function getCodeVerifierCookieName(): string {
  return codeVerifierCookieName;
}
