import "server-only";
import {
  buildDocumentRetentionDisposalPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import {
  documentRetentionDisposalResponseSchema,
  type DocumentRetentionDisposalRequest,
  type DocumentRetentionDisposalResponse,
} from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type RequestDocumentRetentionDisposalOptions = {
  request: Extract<DocumentRetentionDisposalRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function requestDocumentRetentionDisposal({
  request,
  sessionId,
}: RequestDocumentRetentionDisposalOptions): Promise<DocumentRetentionDisposalResponse> {
  const client = createFrappeClient({ sessionId });

  const raw = await client.callMethod<unknown>(
    documentsFrappeMethods.requestRetentionDisposal,
    buildDocumentRetentionDisposalPayload(request),
  );

  return documentRetentionDisposalResponseSchema.parse(raw);
}
