import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { MeetingFormData } from "../../model";

export async function updateMeeting(name: string, input: Partial<MeetingFormData>) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>(`/api/resource/Event/${encodeURIComponent(name)}`, {
    method: "PUT",
    body: input,
  });
}
