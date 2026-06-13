import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const timesheetSortOrders = {
  modified_desc: "modified desc",
  start_date_desc: "start_date desc",
  start_date_asc: "start_date asc",
  employee_asc: "employee asc",
  status_asc: "status asc",
  total_hours_desc: "total_hours desc",
  parent_project_asc: "parent_project asc",
} as const;

export async function getTimesheetsList(filters?: {
  employee?: string;
  status?: string;
  parent_project?: string;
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
      "status",
      "total_hours",
      "total_billable_hours",
      "total_billed_hours",
      "total_billable_amount",
      "total_billed_amount",
      "start_date",
      "parent_project",
      "company",
      "customer",
      "currency",
      "owner",
      "creation",
      "modified",
    ])
  );
  params.append("order_by", getListOrderBy(filters?.sort, timesheetSortOrders, "modified_desc"));
  params.append("limit_start", String(filters?.offset ?? 0));
  params.append("limit_page_length", String(filters?.limit ?? 20));

  const filterList: [string, string, string][] = [];
  if (filters?.employee) filterList.push(["employee", "=", filters.employee]);
  if (filters?.status) filterList.push(["status", "=", filters.status]);
  if (filters?.parent_project) filterList.push(["parent_project", "=", filters.parent_project]);

  if (filterList.length > 0) {
    params.append("filters", JSON.stringify(filterList));
  }

  return client.request<unknown>(`/api/resource/Timesheet?${params.toString()}`, { method: "GET" });
}
