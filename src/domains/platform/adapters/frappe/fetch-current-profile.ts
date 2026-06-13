import "server-only";
import { parseCurrentProfile } from "@/domains/platform/adapters/frappe/parse-current-profile";
import type { CurrentUser } from "@/lib/auth/model";
import { createFrappeClient } from "@/lib/frappe/client";

type FetchCurrentProfileOptions = {
  sessionId: string;
};

export async function fetchCurrentProfile({ sessionId }: FetchCurrentProfileOptions): Promise<CurrentUser> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>("pksp_erp.api.auth.current_profile");

  return parseCurrentProfile(response);
}
