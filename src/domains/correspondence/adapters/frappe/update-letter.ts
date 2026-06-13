import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { LetterFormData } from "../../model";

export async function updateLetter(name: string, input: Partial<LetterFormData>) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
  return client.request<{ data: unknown }>(`/api/resource/PKSP%20Correspondence%20Letter/${encodeURIComponent(name)}`, {
    method: "PUT",
    body: input,
  });
}
