import "server-only";
import { buildDocumentSharePayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { documentShareResponseSchema, type DocumentShareRequest, type DocumentShareResponse } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type ShareDocumentOptions = {
  share: Extract<DocumentShareRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function shareDocument({ share, sessionId }: ShareDocumentOptions): Promise<DocumentShareResponse> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(documentsFrappeMethods.shareDocument, buildDocumentSharePayload(share));

  return documentShareResponseSchema.parse(response);
}
