import "server-only";
import { fetchWorkDeskOverview } from "@/domains/platform/adapters/frappe/fetch-work-desk";
import { buildWorkDeskFixture } from "@/domains/platform/fixtures/work-desk-fixture";
import type { WorkDeskOverview } from "@/domains/platform/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export async function getWorkDeskOverview(): Promise<WorkDeskOverview> {
  const config = getFrappeRuntimeConfig();

  if (config.status === "disabled") {
    return buildWorkDeskFixture();
  }

  try {
    const session = await readAuthSession();
    return await fetchWorkDeskOverview({ sessionId: session?.sid });
  } catch (error) {
    const safeError = toSafeFrappeError(error);
    return {
      ...buildWorkDeskFixture(),
      connection: {
        status: "error",
        messageFa: safeError.messageFa,
      },
    };
  }
}
