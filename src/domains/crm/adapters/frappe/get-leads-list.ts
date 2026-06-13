import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";
import type { FrappeFilter } from "@/lib/frappe/types";

export interface GetLeadsListOptions {
  status?: string;
  source?: string;
  territory?: string;
  search?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}

const leadSortOrders = {
  modified_desc: "modified desc",
  modified_asc: "modified asc",
  lead_name_asc: "lead_name asc",
  status_asc: "status asc",
  company_name_asc: "company_name asc",
} as const;

export async function getLeadsList(options: GetLeadsListOptions = {}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const filters: FrappeFilter[] = [];
  if (options.status) filters.push(["status", "=", options.status]);
  if (options.source) filters.push(["source", "=", options.source]);
  if (options.territory) filters.push(["territory", "=", options.territory]);
  if (options.search) filters.push(["lead_name", "like", `%${options.search}%`]);

  return client.listDocuments("Lead", {
    fields: [
      "name",
      "lead_name",
      "company_name",
      "status",
      "email_id",
      "phone",
      "mobile_no",
      "territory",
      "industry",
      "modified",
      "owner",
    ],
    filters: filters.length > 0 ? filters : undefined,
    orderBy: getListOrderBy(options.sort, leadSortOrders, "modified_desc"),
    limitStart: options.offset ?? 0,
    limitPageLength: options.limit ?? 20,
  });
}
