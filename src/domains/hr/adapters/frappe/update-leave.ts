import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { LeaveFormData } from "../../model";

export async function updateLeave(name: string, input: Partial<LeaveFormData>) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>(`/api/resource/PKSP%20Leave%20Application/${encodeURIComponent(name)}`, {
    method: "PUT",
    body: input,
  });
}
