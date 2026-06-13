import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";

export async function getDefaultCompany(): Promise<string | null> {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  try {
    const response = await client.request<{ data: Array<{ name: string }> }>(
      "/api/resource/Company?fields=[%22name%22]&limit=1",
      { method: "GET" },
    );
    const companies = (response as { data: Array<{ name: string }> }).data;
    return companies[0]?.name ?? null;
  } catch {
    return null;
  }
}
