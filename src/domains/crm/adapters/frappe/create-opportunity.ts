import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { OpportunityCreateInput } from "../../model";

export async function createOpportunity(input: OpportunityCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>("/api/resource/Opportunity", {
    method: "POST",
    body: input,
  });
}
