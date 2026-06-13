import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { CustomerCreateInput } from "../../model";

const customerPayloadKeys = [
  "customer_name",
  "customer_type",
  "customer_group",
  "territory",
  "account_manager",
  "default_currency",
  "tax_id",
  "mobile_no",
  "email_id",
] as const satisfies readonly (keyof CustomerCreateInput)[];

function buildCustomerPayload(input: CustomerCreateInput) {
  const payload: Record<string, unknown> = {};

  for (const key of customerPayloadKeys) {
    if (input[key] !== undefined) {
      payload[key] = input[key];
    }
  }

  return payload;
}

export async function createCustomer(input: CustomerCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>("/api/resource/Customer", {
    method: "POST",
    body: buildCustomerPayload(input),
  });
}
