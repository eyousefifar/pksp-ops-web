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
    time_logs: input.time_logs.map((log) => ({
      activity_type: log.activity_type,
      from_time: toFrappeDatetime(log.from_time),
      to_time: toFrappeDatetime(log.to_time),
      hours: log.hours,
      ...(log.project || input.parent_project ? { project: log.project || input.parent_project } : {}),
      ...(log.description ? { description: log.description } : {}),
      is_billable: log.is_billable ? 1 : 0,
    })),
  };

  const firstLogDate = input.time_logs[0]?.from_time?.slice(0, 10);
  if (input.start_date || firstLogDate) payload.start_date = input.start_date || firstLogDate;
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

function toFrappeDatetime(value: string) {
  const normalized = value.replace("T", " ");
  return normalized.length === 16 ? `${normalized}:00` : normalized;
}
