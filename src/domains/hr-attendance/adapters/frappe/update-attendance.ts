import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { AttendanceUpdateInput } from "../../model";

export async function updateAttendance(name: string, input: AttendanceUpdateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {};

  if (input.employee !== undefined) payload.employee = input.employee;
  if (input.attendance_date !== undefined) payload.attendance_date = input.attendance_date;
  if (input.status !== undefined) payload.status = input.status;
  if (input.shift !== undefined) payload.shift = input.shift;
  if (input.in_time !== undefined) payload.in_time = input.in_time;
  if (input.out_time !== undefined) payload.out_time = input.out_time;
  if (input.working_hours !== undefined) payload.working_hours = input.working_hours;
  if (input.leave_type !== undefined) payload.leave_type = input.leave_type;
  if (input.remarks !== undefined) payload.remarks = input.remarks;

  // QA-012: pass a plain object so the shared Frappe client serializes the body once.
  return client.request<unknown>(
    `/api/resource/PKSP%20Attendance/${encodeURIComponent(name)}`,
    {
      method: "PUT",
      body: payload,
    }
  );
}
