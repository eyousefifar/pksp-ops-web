import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { TimesheetCreateInput } from "../../model";

export async function createTimesheet(input: TimesheetCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {
    employee: input.employee,
    status: input.status,
  };

  if (input.start_date) payload.start_date = input.start_date;
  if (input.parent_project) payload.parent_project = input.parent_project;
  if (input.company) payload.company = input.company;
  if (input.customer) payload.customer = input.customer;
  if (input.currency) payload.currency = input.currency;

  // createFrappeClient serializes object bodies; pre-stringifying sends Frappe a JSON string literal.
  return client.request<unknown>("/api/resource/Timesheet", {
    method: "POST",
    body: payload,
  });
}
