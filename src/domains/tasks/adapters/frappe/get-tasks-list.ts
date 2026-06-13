import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const taskSortOrders = {
  modified_desc: "modified desc",
  modified_asc: "modified asc",
  date_asc: "date asc",
  date_desc: "date desc",
  status_asc: "status asc",
  priority_asc: "priority asc",
  allocated_to_asc: "allocated_to asc",
} as const;

export async function getTasksList(filters?: {
  status?: string;
  allocated_to?: string;
  assigned_by?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const params = new URLSearchParams();
  params.append("fields", JSON.stringify([
    "name", "description", "status", "priority", "date",
    "allocated_to", "assigned_by", "assigned_by_full_name",
    "reference_type", "reference_name", "owner", "creation", "modified",
  ]));
  params.append("order_by", getListOrderBy(filters?.sort, taskSortOrders, "modified_desc"));
  params.append("limit_start", String(filters?.offset ?? 0));
  params.append("limit_page_length", String(filters?.limit ?? 20));

  if (filters?.status) {
    params.append("filters", JSON.stringify([["status", "=", filters.status]]));
  }
  if (filters?.allocated_to) {
    params.append("or_filters", JSON.stringify([["allocated_to", "=", filters.allocated_to]]));
  }

  return client.request<unknown>(`/api/resource/ToDo?${params.toString()}`, { method: "GET" });
}
