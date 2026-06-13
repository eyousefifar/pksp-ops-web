import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";

export async function getAttendanceDetail(name: string) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  return client.request<unknown>(
    `/api/resource/PKSP%20Attendance/${encodeURIComponent(name)}`,
    { method: "GET" }
  );
}
