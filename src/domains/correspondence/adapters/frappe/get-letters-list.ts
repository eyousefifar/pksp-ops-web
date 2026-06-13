import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const letterSortOrders = {
  modified_desc: "modified desc",
  modified_asc: "modified asc",
  title_asc: "title asc",
  status_asc: "status asc",
  letter_type_asc: "letter_type asc",
  priority_asc: "priority asc",
} as const;

export async function getLettersList(filters?: {
  status?: string;
  letter_type?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const params = new URLSearchParams();
  params.append("fields", JSON.stringify([
    "name", "title", "letter_type", "subject", "sender", "recipient",
    "status", "priority", "project", "department", "owner", "creation", "modified",
  ]));
  params.append("order_by", getListOrderBy(filters?.sort, letterSortOrders, "modified_desc"));
  params.append("limit_start", String(filters?.offset ?? 0));
  params.append("limit_page_length", String(filters?.limit ?? 20));

  const filterList: Array<[string, "=", string]> = [];
  if (filters?.status) {
    filterList.push(["status", "=", filters.status]);
  }
  if (filters?.letter_type) {
    filterList.push(["letter_type", "=", filters.letter_type]);
  }
  // QA-030: ERPNext applies combined conditions only when filters are serialized once as one array.
  if (filterList.length > 0) {
    params.append("filters", JSON.stringify(filterList));
  }

  return client.request<unknown>(`/api/resource/PKSP%20Correspondence%20Letter?${params.toString()}`, { method: "GET" });
}
