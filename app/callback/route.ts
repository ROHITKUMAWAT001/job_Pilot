import { createAuthActions } from "@insforge/sdk/ssr";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

import { getCodeVerifierCookieName } from "@/lib/oauth";

function redirectToLogin(request: NextRequest): NextResponse {
  const response = NextResponse.redirect(new URL("/login?error=oauth", request.url));
  response.cookies.delete(getCodeVerifierCookieName());
  return response;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const code = request.nextUrl.searchParams.get("insforge_code");
  const verifier = (await cookies()).get(getCodeVerifierCookieName())?.value;

  if (!code || !verifier) {
    return redirectToLogin(request);
  }

  const response = NextResponse.redirect(new URL("/dashboard", request.url));
  const auth = createAuthActions({
    requestCookies: request.cookies,
    responseCookies: response.cookies,
  });

  try {
    const { error } = await auth.exchangeOAuthCode(code, verifier);

    if (error) {
      console.error("[callback] OAuth code exchange failed");
      return redirectToLogin(request);
    }
  } catch {
    console.error("[callback] OAuth code exchange failed");
    return redirectToLogin(request);
  }

  response.cookies.delete(getCodeVerifierCookieName());
  return response;
}
