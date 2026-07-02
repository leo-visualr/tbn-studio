import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  DEMO_SESSIONS,
  DEMO_SESSION_COOKIE,
  isDemoRole,
  serializeDemoSession,
} from "@/lib/demo-session";

const roleRedirects = {
  "system-admin": "/admin",
  "client-admin": "/projects/northwind",
  "client-user": "/projects/northwind/workflow/design/prototype",
  guest: "/projects/northwind",
} as const;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<unknown> }
) {
  const { role } = (await params) as { role?: string };
  const demoRole = role && isDemoRole(role) ? role : "system-admin";
  const session = DEMO_SESSIONS[demoRole];
  const redirectUrl = new URL(roleRedirects[demoRole], request.url);
  const response = NextResponse.redirect(redirectUrl);

  response.cookies.set({
    name: DEMO_SESSION_COOKIE,
    value: serializeDemoSession(session),
    path: "/",
    sameSite: "lax",
  });

  return response;
}
