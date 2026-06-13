import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { ProjectTaskCreateInput } from "../../model";

export async function createProjectTask(input: ProjectTaskCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {
    subject: input.subject,
    project: input.project,
    status: input.status,
    priority: input.priority,
  };

  if (input.exp_start_date) payload.exp_start_date = input.exp_start_date;
  if (input.exp_end_date) payload.exp_end_date = input.exp_end_date;
  if (input.description) payload.description = input.description;
  if (input.completed_by) payload.completed_by = input.completed_by;
  if (input.company) payload.company = input.company;
  if (input.department) payload.department = input.department;
  if (input.parent_task) payload.parent_task = input.parent_task;
  if (input.type) payload.type = input.type;

  // createFrappeClient serializes object bodies; pre-stringifying sends Frappe a JSON string literal.
  return client.request<unknown>("/api/resource/Task", {
    method: "POST",
    body: payload,
  });
}
