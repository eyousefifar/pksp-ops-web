import "server-only";
import { fetchCurrentProfile } from "@/domains/platform/adapters/frappe/fetch-current-profile";
import { buildModuleAccess } from "@/domains/platform/permissions";
import type { CurrentUser } from "@/lib/auth/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await readAuthSession();

  if (!session) {
    return null;
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "enabled") {
    try {
      return await fetchCurrentProfile({ sessionId: session.sid });
    } catch {
      return sessionUser(session.user, session.fullName);
    }
  }

  return sessionUser(session.user, session.fullName);
}

function sessionUser(email: string, fullNameFa: string): CurrentUser {
  return {
    email,
    fullNameFa,
    roles: [],
    department: null,
    modules: buildModuleAccess([]),
    source: "session",
  };
}
