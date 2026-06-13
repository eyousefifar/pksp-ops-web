import "server-only";
import {
  buildDocumentsArchiveStatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentsArchiveStateUpdate } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type UpdateDocumentsArchiveStateOptions = {
  archiveStateUpdate: Extract<DocumentsArchiveStateUpdate, { status: "ok" }>;
  sessionId?: string;
};

export async function updateDocumentsArchiveState({ archiveStateUpdate, sessionId }: UpdateDocumentsArchiveStateOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.bulkUpdateArchiveState, buildDocumentsArchiveStatePayload(archiveStateUpdate));
}
