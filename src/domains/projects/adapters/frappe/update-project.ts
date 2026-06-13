import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { ProjectUpdateInput } from "../../model";

export async function updateProject(name: string, input: ProjectUpdateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {};

  if (input.project_name !== undefined) payload.project_name = input.project_name;
  if (input.status !== undefined) payload.status = input.status;
  if (input.project_type !== undefined) payload.project_type = input.project_type;
  if (input.expected_start_date !== undefined) payload.expected_start_date = input.expected_start_date;
  if (input.expected_end_date !== undefined) payload.expected_end_date = input.expected_end_date;
  if (input.estimated_costing !== undefined) payload.estimated_costing = input.estimated_costing;
  if (input.company !== undefined) payload.company = input.company;
  if (input.department !== undefined) payload.department = input.department;
  if (input.customer !== undefined) payload.customer = input.customer;
  if (input.priority !== undefined) payload.priority = input.priority;
  if (input.notes !== undefined) payload.notes = input.notes;

  // createFrappeClient serializes object bodies; pre-stringifying sends Frappe a JSON string literal.
  return client.request<unknown>(`/api/resource/Project/${encodeURIComponent(name)}`, {
    method: "PUT",
    body: payload,
  });
}
