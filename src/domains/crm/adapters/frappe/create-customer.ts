import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { CustomerCreateInput } from "../../model";

export async function createCustomer(input: CustomerCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>("/api/resource/Customer", {
    method: "POST",
    body: input,
  });
}
