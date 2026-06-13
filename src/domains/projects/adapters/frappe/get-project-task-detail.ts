import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";

export async function getProjectTaskDetail(name: string) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  return client.request<unknown>(`/api/resource/Task/${encodeURIComponent(name)}`, {
    method: "GET",
  });
}
