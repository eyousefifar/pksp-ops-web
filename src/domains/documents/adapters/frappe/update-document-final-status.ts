import "server-only";
import {
  buildDocumentFinalStatusPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import {
  documentFinalStatusResponseSchema,
  type DocumentFinalStatusResponse,
  type DocumentFinalStatusUpdate,
} from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type UpdateDocumentFinalStatusOptions = {
  finalStatusUpdate: Extract<DocumentFinalStatusUpdate, { status: "ok" }>;
  sessionId?: string;
};

export async function updateDocumentFinalStatus({
  finalStatusUpdate,
  sessionId,
}: UpdateDocumentFinalStatusOptions): Promise<DocumentFinalStatusResponse> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(
    documentsFrappeMethods.updateFinalStatus,
    buildDocumentFinalStatusPayload(finalStatusUpdate),
  );

  return documentFinalStatusResponseSchema.parse(response);
}
