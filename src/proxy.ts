import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { canViewProject } from "@/lib/data";
import {
  DEMO_SESSIONS,
  DEMO_SESSION_COOKIE,
  isDemoRole,
  parseDemoSession,
  serializeDemoSession,
} from "@/lib/demo-session";

const guestBlockedPrefixes = ["/account", "/admin", "/models", "/workflows", "/projects/new"];

export function proxy(request: NextRequest) {
  const demoRole = request.nextUrl.searchParams.get("demo");
  if (demoRole && isDemoRole(demoRole)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.searchParams.delete("demo");
    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set({
      name: DEMO_SESSION_COOKIE,
      value: serializeDemoSession(DEMO_SESSIONS[demoRole]),
      path: "/",
      sameSite: "lax",
    });
    return response;
  }

  const session = parseDemoSession(request.cookies.get(DEMO_SESSION_COOKIE)?.value);

  if (session.role !== "guest") {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/projects", request.url));
  }

  if (guestBlockedPrefixes.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.redirect(new URL("/projects", request.url));
  }

  const projectId = pathname.match(/^\/projects\/([^/]+)/)?.[1];

  if (projectId && !canViewProject(session.organizationId, projectId)) {
    return NextResponse.redirect(new URL("/projects", request.url));
  }

  if (
    projectId &&
    (pathname === `/projects/${projectId}/new-data` || pathname.endsWith("/generate"))
  ) {
    return NextResponse.redirect(new URL(`/projects/${projectId}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/account/:path*",
    "/admin/:path*",
    "/models/:path*",
    "/workflows/:path*",
    "/projects/:path*",
  ],
};
