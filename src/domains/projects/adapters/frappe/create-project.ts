import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { ProjectCreateInput } from "../../model";

export async function createProject(input: ProjectCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {
    project_name: input.project_name,
    status: input.status,
    company: input.company,
  };

  if (input.project_type) payload.project_type = input.project_type;
  if (input.expected_start_date) payload.expected_start_date = input.expected_start_date;
  if (input.expected_end_date) payload.expected_end_date = input.expected_end_date;
  if (input.estimated_costing !== undefined) payload.estimated_costing = input.estimated_costing;
  if (input.department) payload.department = input.department;
  if (input.customer) payload.customer = input.customer;
  if (input.priority) payload.priority = input.priority;
  if (input.notes) payload.notes = input.notes;

  // createFrappeClient serializes object bodies; pre-stringifying sends Frappe a JSON string literal.
  return client.request<unknown>("/api/resource/Project", {
    method: "POST",
    body: payload,
  });
}
