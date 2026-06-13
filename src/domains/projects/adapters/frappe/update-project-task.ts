import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { ProjectTaskUpdateInput } from "../../model";

export async function updateProjectTask(name: string, input: ProjectTaskUpdateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {};

  if (input.subject !== undefined) payload.subject = input.subject;
  if (input.project !== undefined) payload.project = input.project;
  if (input.status !== undefined) payload.status = input.status;
  if (input.priority !== undefined) payload.priority = input.priority;
  if (input.exp_start_date !== undefined) payload.exp_start_date = input.exp_start_date;
  if (input.exp_end_date !== undefined) payload.exp_end_date = input.exp_end_date;
  if (input.description !== undefined) payload.description = input.description;
  if (input.completed_by !== undefined) payload.completed_by = input.completed_by;
  if (input.company !== undefined) payload.company = input.company;
  if (input.department !== undefined) payload.department = input.department;
  if (input.parent_task !== undefined) payload.parent_task = input.parent_task;
  if (input.type !== undefined) payload.type = input.type;

  // createFrappeClient serializes object bodies; pre-stringifying sends Frappe a JSON string literal.
  return client.request<unknown>(`/api/resource/Task/${encodeURIComponent(name)}`, {
    method: "PUT",
    body: payload,
  });
}
