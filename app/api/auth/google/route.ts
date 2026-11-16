import type { NextRequest } from "next/server";

import { startOAuth } from "@/lib/oauth";

export async function GET(request: NextRequest): Promise<Response> {
  return startOAuth("google", request);
}
