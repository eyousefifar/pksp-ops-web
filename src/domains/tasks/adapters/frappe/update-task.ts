import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { TaskFormData } from "../../model";

export async function updateTask(name: string, input: Partial<TaskFormData>) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>(`/api/resource/ToDo/${encodeURIComponent(name)}`, {
    method: "PUT",
    body: input,
  });
}
