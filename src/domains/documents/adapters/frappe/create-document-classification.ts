import "server-only";
import {
  buildDocumentClassificationCreatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentClassificationCreateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type CreateDocumentClassificationOptions = {
  classification: Extract<DocumentClassificationCreateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function createDocumentClassification({ classification, sessionId }: CreateDocumentClassificationOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.createClassification, buildDocumentClassificationCreatePayload(classification));
}
