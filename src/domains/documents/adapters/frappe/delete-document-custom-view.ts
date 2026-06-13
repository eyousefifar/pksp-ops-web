import "server-only";
import {
  buildDocumentCustomViewDeletePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentCustomViewDeleteRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type DeleteDocumentCustomViewOptions = {
  view: Extract<DocumentCustomViewDeleteRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function deleteDocumentCustomView({ view, sessionId }: DeleteDocumentCustomViewOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.deleteCustomView, buildDocumentCustomViewDeletePayload(view));
}
