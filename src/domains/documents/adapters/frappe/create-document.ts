import "server-only";
import {
  buildDocumentCreatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import { documentCreatedSchema, type DocumentCreated, type DocumentCreateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type CreateDocumentOptions = {
  document: Extract<DocumentCreateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function createDocument({ document, sessionId }: CreateDocumentOptions): Promise<DocumentCreated> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(documentsFrappeMethods.createDocument, buildDocumentCreatePayload(document));

  return documentCreatedSchema.parse(response);
}
