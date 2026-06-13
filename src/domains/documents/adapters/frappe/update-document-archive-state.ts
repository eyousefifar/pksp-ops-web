import "server-only";
import {
  buildDocumentArchiveStatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import {
  documentArchiveStateResponseSchema,
  type DocumentArchiveStateResponse,
  type DocumentArchiveStateUpdate,
} from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type UpdateDocumentArchiveStateOptions = {
  archiveStateUpdate: Extract<DocumentArchiveStateUpdate, { status: "ok" }>;
  sessionId?: string;
};

export async function updateDocumentArchiveState({
  archiveStateUpdate,
  sessionId,
}: UpdateDocumentArchiveStateOptions): Promise<DocumentArchiveStateResponse> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(
    documentsFrappeMethods.updateArchiveState,
    buildDocumentArchiveStatePayload(archiveStateUpdate),
  );

  return documentArchiveStateResponseSchema.parse(response);
}
