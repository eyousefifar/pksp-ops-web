import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const projectSortOrders = {
  modified_desc: "modified desc",
  project_name_asc: "project_name asc",
  status_asc: "status asc",
  expected_end_date_asc: "expected_end_date asc",
  percent_complete_desc: "percent_complete desc",
  customer_asc: "customer asc",
} as const;

export async function getProjectsList(filters?: {
  status?: string;
  customer?: string;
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
      "project_name",
      "status",
      "project_type",
      "expected_start_date",
      "expected_end_date",
      "percent_complete",
      "estimated_costing",
      "total_sales_amount",
      "total_billable_amount",
      "total_billed_amount",
      "company",
      "department",
      "customer",
      "priority",
      "notes",
      "is_active",
      "owner",
      "creation",
      "modified",
    ])
  );
  params.append("order_by", getListOrderBy(filters?.sort, projectSortOrders, "modified_desc"));
  params.append("limit_start", String(filters?.offset ?? 0));
  params.append("limit_page_length", String(filters?.limit ?? 20));

  const filterList: [string, string, string][] = [];
  if (filters?.status) filterList.push(["status", "=", filters.status]);
  if (filters?.customer) filterList.push(["customer", "=", filters.customer]);

  if (filterList.length > 0) {
    params.append("filters", JSON.stringify(filterList));
  }

  return client.request<unknown>(`/api/resource/Project?${params.toString()}`, { method: "GET" });
}
