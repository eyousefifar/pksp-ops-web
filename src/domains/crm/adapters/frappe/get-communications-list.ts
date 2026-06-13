import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { FrappeFilter } from "@/lib/frappe/types";

export interface GetCommunicationsListOptions {
  referenceDoctype: string;
  referenceName: string;
  limit?: number;
}

export async function getCommunicationsList(options: GetCommunicationsListOptions) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const filters: FrappeFilter[] = [
    ["reference_doctype", "=", options.referenceDoctype],
    ["reference_name", "=", options.referenceName],
  ];

  return client.listDocuments("Communication", {
    fields: [
      "name",
      "subject",
      "communication_medium",
      "communication_type",
      "sent_or_received",
      "creation",
      // QA-016: communicationSchema requires modified, so request it with activity rows.
      "modified",
      "user",
      "content",
      "sender",
      "phone_no",
    ],
    filters,
    orderBy: "creation desc",
    limitPageLength: options.limit ?? 50,
  });
}
