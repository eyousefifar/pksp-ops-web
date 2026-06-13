import "server-only";
import {
  buildDocumentMetadataPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentMetadataUpdate } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type UpdateDocumentMetadataOptions = {
  metadata: Extract<DocumentMetadataUpdate, { status: "ok" }>;
  sessionId?: string;
};

export async function updateDocumentMetadata({ metadata, sessionId }: UpdateDocumentMetadataOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.updateMetadata, buildDocumentMetadataPayload(metadata));
}
