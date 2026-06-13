import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const expenseSortOrders = {
  modified_desc: "modified desc",
  expense_date_desc: "expense_date desc",
  expense_date_asc: "expense_date asc",
  amount_desc: "amount desc",
  employee_asc: "employee asc",
  status_asc: "status asc",
} as const;

export async function getExpenseList(filters?: {
  status?: string;
  employee?: string;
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
      "expense_type",
      "amount",
      "currency",
      "expense_date",
      "description",
      "status",
      "approver",
      "project",
      "owner",
      "creation",
      "modified",
    ])
  );
  params.append("order_by", getListOrderBy(filters?.sort, expenseSortOrders, "modified_desc"));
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

  return client.request<unknown>(
    `/api/resource/PKSP%20Expense%20Claim?${params.toString()}`,
    { method: "GET" }
  );
}
