import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";
import type { FrappeFilter } from "@/lib/frappe/types";

export interface GetOpportunitiesListOptions {
  status?: string;
  salesStage?: string;
  search?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}

const opportunitySortOrders = {
  modified_desc: "modified desc",
  modified_asc: "modified asc",
  expected_closing_asc: "expected_closing asc",
  opportunity_amount_desc: "opportunity_amount desc",
  probability_desc: "probability desc",
  status_asc: "status asc",
  sales_stage_asc: "sales_stage asc",
} as const;

export async function getOpportunitiesList(options: GetOpportunitiesListOptions = {}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const filters: FrappeFilter[] = [];
  if (options.status) filters.push(["status", "=", options.status]);
  if (options.salesStage) filters.push(["sales_stage", "=", options.salesStage]);
  if (options.search) filters.push(["customer_name", "like", `%${options.search}%`]);

  return client.listDocuments("Opportunity", {
    fields: [
      "name",
      "customer_name",
      "opportunity_from",
      "party_name",
      "opportunity_amount",
      "currency",
      "sales_stage",
      "status",
      "expected_closing",
      "probability",
      "modified",
      "owner",
    ],
    filters: filters.length > 0 ? filters : undefined,
    orderBy: getListOrderBy(options.sort, opportunitySortOrders, "modified_desc"),
    limitStart: options.offset ?? 0,
    limitPageLength: options.limit ?? 20,
  });
}
