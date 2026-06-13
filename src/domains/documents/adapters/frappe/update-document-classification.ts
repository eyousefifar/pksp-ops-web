import "server-only";
import {
  buildDocumentClassificationUpdatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentClassificationUpdateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type UpdateDocumentClassificationOptions = {
  classification: Extract<DocumentClassificationUpdateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function updateDocumentClassification({ classification, sessionId }: UpdateDocumentClassificationOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.updateClassification, buildDocumentClassificationUpdatePayload(classification));
}
