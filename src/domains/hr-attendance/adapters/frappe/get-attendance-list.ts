import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const attendanceSortOrders = {
  attendance_date_desc: "attendance_date desc",
  attendance_date_asc: "attendance_date asc",
  employee_asc: "employee asc",
  status_asc: "status asc",
  working_hours_desc: "working_hours desc",
} as const;

export async function getAttendanceList(filters?: {
  status?: string;
  employee?: string;
  date_from?: string;
  date_to?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const params = new URLSearchParams();
  params.append(
    "fields",
    JSON.stringify([
      "name",
      "employee",
      "employee_name",
      "attendance_date",
      "status",
      "shift",
      "in_time",
      "out_time",
      "working_hours",
      "leave_type",
      "remarks",
      "owner",
      "creation",
      "modified",
    ])
  );
  params.append("order_by", getListOrderBy(filters?.sort, attendanceSortOrders, "attendance_date_desc"));
  params.append("limit_start", String(filters?.offset ?? 0));
  params.append("limit_page_length", String(filters?.limit ?? 20));

  const filterList: [string, string, string][] = [];
  if (filters?.status) filterList.push(["status", "=", filters.status]);
  if (filters?.employee) filterList.push(["employee", "=", filters.employee]);
  if (filters?.date_from) filterList.push(["attendance_date", ">=", filters.date_from]);
  if (filters?.date_to) filterList.push(["attendance_date", "<=", filters.date_to]);

  if (filterList.length > 0) {
    params.append("filters", JSON.stringify(filterList));
  }

  return client.request<unknown>(
    `/api/resource/PKSP%20Attendance?${params.toString()}`,
    { method: "GET" }
  );
}
