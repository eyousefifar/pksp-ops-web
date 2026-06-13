import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { LeadCreateInput } from "../../model";
import { buildLeadPayload } from "./lead-payload";

export async function createLead(input: LeadCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>("/api/resource/Lead", {
    method: "POST",
    body: buildLeadPayload(input),
  });
}
