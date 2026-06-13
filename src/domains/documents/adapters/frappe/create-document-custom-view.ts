import "server-only";
import {
  buildDocumentCustomViewCreatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentCustomViewCreateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type CreateDocumentCustomViewOptions = {
  view: Extract<DocumentCustomViewCreateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function createDocumentCustomView({ view, sessionId }: CreateDocumentCustomViewOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.createCustomView, buildDocumentCustomViewCreatePayload(view));
}
