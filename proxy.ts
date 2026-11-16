import { updateSession } from "@insforge/sdk/ssr/middleware";
import { NextResponse, type NextRequest } from "next/server";

function redirectToLogin(request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL("/login", request.url));
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const response = NextResponse.next({ request });

  try {
    const { accessToken } = await updateSession({
      requestCookies: request.cookies,
      responseCookies: response.cookies,
    });

    if (!accessToken) {
      return redirectToLogin(request);
    }
  } catch {
    console.error("[proxy] Session verification failed");
    return redirectToLogin(request);
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/find-jobs/:path*"],
};
