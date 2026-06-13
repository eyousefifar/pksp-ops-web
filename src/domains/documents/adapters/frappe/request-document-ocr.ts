import "server-only";
import {
  buildDocumentOcrRequestPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentOcrRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type RequestDocumentOcrOptions = {
  request: Extract<DocumentOcrRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function requestDocumentOcr({ request, sessionId }: RequestDocumentOcrOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.requestOcr, buildDocumentOcrRequestPayload(request));
}
