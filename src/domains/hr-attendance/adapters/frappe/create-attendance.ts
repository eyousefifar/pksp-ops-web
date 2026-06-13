import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { AttendanceCreateInput } from "../../model";

export async function createAttendance(input: AttendanceCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {
    employee: input.employee,
    attendance_date: input.attendance_date,
    status: input.status,
  };

  if (input.shift) payload.shift = input.shift;
  if (input.in_time) payload.in_time = input.in_time;
  if (input.out_time) payload.out_time = input.out_time;
  if (input.working_hours !== undefined) payload.working_hours = input.working_hours;
  if (input.leave_type) payload.leave_type = input.leave_type;
  if (input.remarks) payload.remarks = input.remarks;

  // QA-012: pass a plain object so the shared Frappe client serializes the body once.
  return client.request<unknown>("/api/resource/PKSP%20Attendance", {
    method: "POST",
    body: payload,
  });
}
