import "server-only";
import { cookies } from "next/headers";
import { getAuthSessionConfig } from "@/lib/env/server";
import type { AuthSession } from "@/lib/auth/model";
import { openSealedSession, sealSession } from "@/lib/auth/seal-session";

export async function readAuthSession(): Promise<AuthSession | null> {
  const config = getAuthSessionConfig();
  if (config.status !== "enabled") {
    return null;
  }

  const cookieStore = await cookies();
  const sealed = cookieStore.get(config.cookieName)?.value;
  if (!sealed) {
    return null;
  }

  return openSealedSession(sealed, config.secret);
}

export async function writeAuthSession(session: AuthSession) {
  const config = getAuthSessionConfig();
  if (config.status !== "enabled") {
    throw new Error("AUTH_SESSION_SECRET is required before writing an auth session.");
  }

  const cookieStore = await cookies();
  cookieStore.set(config.cookieName, sealSession(session, config.secret), sessionCookieOptions(config));
}

export async function clearAuthSession() {
  const config = getAuthSessionConfig();
  const cookieStore = await cookies();
  cookieStore.set(config.cookieName, "", {
    ...sessionCookieOptions({ secure: config.status === "enabled" ? config.secure : false, maxAgeSeconds: 0 }),
    maxAge: 0,
  });
}

function sessionCookieOptions(config: { secure: boolean; maxAgeSeconds: number }) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: config.secure,
    path: "/",
    maxAge: config.maxAgeSeconds,
  };
}
