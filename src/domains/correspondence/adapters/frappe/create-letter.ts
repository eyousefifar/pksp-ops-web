import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { LetterCreateInput } from "../../model";

export async function createLetter(input: LetterCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>("/api/resource/PKSP%20Correspondence%20Letter", {
    method: "POST",
    body: input,
  });
}
