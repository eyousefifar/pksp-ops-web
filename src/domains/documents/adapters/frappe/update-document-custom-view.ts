import "server-only";
import {
  buildDocumentCustomViewUpdatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentCustomViewUpdateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type UpdateDocumentCustomViewOptions = {
  view: Extract<DocumentCustomViewUpdateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function updateDocumentCustomView({ view, sessionId }: UpdateDocumentCustomViewOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.updateCustomView, buildDocumentCustomViewUpdatePayload(view));
}
