import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const leaveSortOrders = {
  modified_desc: "modified desc",
  from_date_desc: "from_date desc",
  from_date_asc: "from_date asc",
  employee_asc: "employee asc",
  status_asc: "status asc",
  total_leave_days_desc: "total_leave_days desc",
} as const;

export async function getLeaveList(filters?: {
  status?: string;
  employee?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const params = new URLSearchParams();
  params.append("fields", JSON.stringify([
    "name", "employee", "employee_name", "leave_type", "from_date", "to_date",
    "half_day", "total_leave_days", "reason", "status", "leave_approver",
    "owner", "creation", "modified",
  ]));
  params.append("order_by", getListOrderBy(filters?.sort, leaveSortOrders, "modified_desc"));
  params.append("limit_start", String(filters?.offset ?? 0));
  params.append("limit_page_length", String(filters?.limit ?? 20));

  const filterList: Array<[string, "=", string]> = [];
  if (filters?.status) {
    filterList.push(["status", "=", filters.status]);
  }
  if (filters?.employee) {
    filterList.push(["employee", "=", filters.employee]);
  }
  // QA-030: ERPNext applies combined conditions only when filters are serialized once as one array.
  if (filterList.length > 0) {
    params.append("filters", JSON.stringify(filterList));
  }

  return client.request<unknown>(`/api/resource/PKSP%20Leave%20Application?${params.toString()}`, { method: "GET" });
}
