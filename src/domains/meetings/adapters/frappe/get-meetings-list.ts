import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const meetingSortOrders = {
  starts_on_desc: "starts_on desc",
  starts_on_asc: "starts_on asc",
  subject_asc: "subject asc",
  status_asc: "status asc",
  event_category_asc: "event_category asc",
} as const;

export async function getMeetingsList(filters?: {
  status?: string;
  category?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const params = new URLSearchParams();
  params.append("fields", JSON.stringify([
    "name", "subject", "event_category", "event_type", "starts_on", "ends_on",
    "status", "location", "description", "all_day", "owner", "creation", "modified",
  ]));
  params.append("order_by", getListOrderBy(filters?.sort, meetingSortOrders, "starts_on_desc"));
  params.append("limit_start", String(filters?.offset ?? 0));
  params.append("limit_page_length", String(filters?.limit ?? 20));

  const filterList: Array<[string, "=", string]> = [];
  if (filters?.status) {
    filterList.push(["status", "=", filters.status]);
  }
  if (filters?.category) {
    filterList.push(["event_category", "=", filters.category]);
  }
  // QA-030: ERPNext applies combined conditions only when filters are serialized once as one array.
  if (filterList.length > 0) {
    params.append("filters", JSON.stringify(filterList));
  }

  return client.request<unknown>(`/api/resource/Event?${params.toString()}`, { method: "GET" });
}
