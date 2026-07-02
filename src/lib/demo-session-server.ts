import { cookies } from "next/headers";

import {
  DEMO_SESSION_COOKIE,
  parseDemoSession,
  type DemoSession,
} from "@/lib/demo-session";

export async function getDemoSession(): Promise<DemoSession> {
  const cookieStore = await cookies();
  return parseDemoSession(cookieStore.get(DEMO_SESSION_COOKIE)?.value);
}
