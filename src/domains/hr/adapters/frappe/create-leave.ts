import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { LeaveCreateInput } from "../../model";

export async function createLeave(input: LeaveCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>("/api/resource/PKSP%20Leave%20Application", {
    method: "POST",
    body: input,
  });
}
