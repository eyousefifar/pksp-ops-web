import "server-only";
import {
  buildDocumentVersionRestorePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import {
  documentVersionRestoreResponseSchema,
  type DocumentVersionRestore,
  type DocumentVersionRestoreResponse,
} from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type RestoreDocumentVersionOptions = {
  versionRestore: Extract<DocumentVersionRestore, { status: "ok" }>;
  sessionId?: string;
};

export async function restoreDocumentVersion({
  versionRestore,
  sessionId,
}: RestoreDocumentVersionOptions): Promise<DocumentVersionRestoreResponse> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(
    documentsFrappeMethods.restoreVersion,
    buildDocumentVersionRestorePayload(versionRestore),
  );

  return documentVersionRestoreResponseSchema.parse(response);
}
