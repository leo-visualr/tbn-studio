"use client";

import {
  createContext,
  createElement,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  DEFAULT_DEMO_SESSION,
  DEMO_SESSION_COOKIE,
  parseDemoSession,
  serializeDemoSession,
  type DemoSession,
} from "@/lib/demo-session";

function getCookieSnapshot() {
  if (typeof document === "undefined") return "";

  // Prefer the role stamped on <html> by the server (and the before-paint
  // inline script). This is guaranteed correct on the very first client render
  // and matches the SSR markup, so there's no flash of edit UI during
  // hydration. Falls back to the cookie/param if the attribute is missing.
  const stamped = document.documentElement.dataset.demoRole;
  if (stamped) return stamped;

  const params = new URLSearchParams(window.location.search);
  const demoRole = params.get("demo");
  if (demoRole) return demoRole;

  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${DEMO_SESSION_COOKIE}=`));

  return cookie?.split("=").slice(1).join("=") ?? "";
}

function subscribeToSessionChanges(onStoreChange: () => void) {
  // Re-check the cookie right after mount so the very first client paint
  // reconciles against the live cookie (avoids a flash of the SSR/default
  // session before focus/visibility events ever fire).
  const initialCheck = window.setTimeout(onStoreChange, 0);

  window.addEventListener("focus", onStoreChange);
  document.addEventListener("visibilitychange", onStoreChange);

  return () => {
    window.clearTimeout(initialCheck);
    window.removeEventListener("focus", onStoreChange);
    document.removeEventListener("visibilitychange", onStoreChange);
  };
}

const DemoSessionContext = createContext<DemoSession>(DEFAULT_DEMO_SESSION);

export function DemoSessionProvider({
  initialSession,
  children,
}: {
  initialSession: DemoSession;
  children: ReactNode;
}) {
  const initialCookieValue = serializeDemoSession(initialSession);
  const cookieValue = useSyncExternalStore(
    subscribeToSessionChanges,
    getCookieSnapshot,
    () => initialCookieValue
  );
  const session = cookieValue ? parseDemoSession(cookieValue) : initialSession;

  return createElement(DemoSessionContext.Provider, { value: session }, children);
}

export function useDemoSession(): DemoSession {
  return useContext(DemoSessionContext);
}
