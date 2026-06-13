import "server-only";
import {
  buildDocumentShareRevokePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import { documentShareRevokeResponseSchema, type DocumentShareRevokeRequest, type DocumentShareRevokeResponse } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type RevokeDocumentShareOptions = {
  revoke: Extract<DocumentShareRevokeRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function revokeDocumentShare({ revoke, sessionId }: RevokeDocumentShareOptions): Promise<DocumentShareRevokeResponse> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(documentsFrappeMethods.revokeDocumentShare, buildDocumentShareRevokePayload(revoke));

  return documentShareRevokeResponseSchema.parse(response);
}
