import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";
import type { FrappeFilter } from "@/lib/frappe/types";

export interface GetCustomersListOptions {
  customerType?: string;
  territory?: string;
  search?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}

const customerSortOrders = {
  modified_desc: "modified desc",
  modified_asc: "modified asc",
  customer_name_asc: "customer_name asc",
  customer_type_asc: "customer_type asc",
  territory_asc: "territory asc",
} as const;

export async function getCustomersList(options: GetCustomersListOptions = {}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const filters: FrappeFilter[] = [];
  if (options.customerType) filters.push(["customer_type", "=", options.customerType]);
  if (options.territory) filters.push(["territory", "=", options.territory]);
  if (options.search) filters.push(["customer_name", "like", `%${options.search}%`]);

  return client.listDocuments("Customer", {
    fields: [
      "name",
      "customer_name",
      "customer_type",
      "customer_group",
      "territory",
      "account_manager",
      "email_id",
      "mobile_no",
      "modified",
    ],
    filters: filters.length > 0 ? filters : undefined,
    orderBy: getListOrderBy(options.sort, customerSortOrders, "modified_desc"),
    limitStart: options.offset ?? 0,
    limitPageLength: options.limit ?? 20,
  });
}
