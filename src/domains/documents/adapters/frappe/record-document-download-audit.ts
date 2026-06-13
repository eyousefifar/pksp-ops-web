import "server-only";
import {
  buildDocumentDownloadAuditPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

type RecordDocumentDownloadAuditOptions = {
  name: string;
  version?: string | null;
  sessionId?: string;
};

export async function recordDocumentDownloadAudit({ name, version, sessionId }: RecordDocumentDownloadAuditOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.recordDownloadAudit, buildDocumentDownloadAuditPayload({ name, version }));
}
