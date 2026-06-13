import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { ContactCreateInput } from "../../model";
import { buildContactPayload } from "./contact-payload";

export async function createContact(input: ContactCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>("/api/resource/Contact", {
    method: "POST",
    body: buildContactPayload(input),
  });
}
