export const DEMO_SESSION_COOKIE = "tbn-demo-session";

export type DemoRole = "system-admin" | "client-admin" | "client-user" | "guest";

export interface DemoSession {
  role: DemoRole;
  organizationId: string;
  label: string;
  canEdit: boolean;
  canComment: boolean;
}

export const DEFAULT_DEMO_SESSION: DemoSession = {
  role: "system-admin",
  organizationId: "tbn",
  label: "System admin",
  canEdit: true,
  canComment: true,
};

export const DEMO_SESSIONS: Record<DemoRole, DemoSession> = {
  "system-admin": DEFAULT_DEMO_SESSION,
  "client-admin": {
    role: "client-admin",
    organizationId: "northwind",
    label: "Client admin",
    canEdit: true,
    canComment: true,
  },
  "client-user": {
    role: "client-user",
    organizationId: "northwind",
    label: "Client user",
    canEdit: true,
    canComment: true,
  },
  guest: {
    role: "guest",
    organizationId: "northwind",
    label: "Guest",
    canEdit: false,
    canComment: true,
  },
};

export function isDemoRole(value: string): value is DemoRole {
  return value in DEMO_SESSIONS;
}

export function parseDemoSession(value?: string): DemoSession {
  if (!value) return DEFAULT_DEMO_SESSION;

  if (isDemoRole(value)) return DEMO_SESSIONS[value];

  try {
    let decoded = value;
    for (let i = 0; i < 3; i += 1) {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }

    if (isDemoRole(decoded)) return DEMO_SESSIONS[decoded];

    const parsed = JSON.parse(decoded) as Partial<DemoSession>;
    return parsed.role && isDemoRole(parsed.role)
      ? DEMO_SESSIONS[parsed.role]
      : DEFAULT_DEMO_SESSION;
  } catch {
    return DEFAULT_DEMO_SESSION;
  }
}

export function serializeDemoSession(session: DemoSession): string {
  return session.role;
}
