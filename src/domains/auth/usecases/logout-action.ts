"use server";

import { redirect } from "next/navigation";
import { readAuthSession, clearAuthSession } from "@/lib/auth/session-cookie";
import { logoutFromFrappe } from "@/lib/auth/frappe-auth";

export async function logoutAction() {
  const session = await readAuthSession();
  await clearAuthSession();

  if (session) {
    try {
      await logoutFromFrappe(session.sid);
    } catch {
      // Local session is already cleared; failing remote logout should not trap the user.
    }
  }

  redirect("/login?signedOut=1");
}
