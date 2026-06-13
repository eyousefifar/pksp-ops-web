import "server-only";
import {
  buildDocumentClassificationDeletePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentClassificationDeleteRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type DeleteDocumentClassificationOptions = {
  classification: Extract<DocumentClassificationDeleteRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function deleteDocumentClassification({ classification, sessionId }: DeleteDocumentClassificationOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.deleteClassification, buildDocumentClassificationDeletePayload(classification));
}
