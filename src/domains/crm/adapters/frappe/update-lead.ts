import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { LeadUpdateInput } from "../../model";
import { buildLeadPayload } from "./lead-payload";

export async function updateLead(name: string, input: LeadUpdateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>(`/api/resource/Lead/${encodeURIComponent(name)}`, {
    method: "PUT",
    body: buildLeadPayload(input),
  });
}
