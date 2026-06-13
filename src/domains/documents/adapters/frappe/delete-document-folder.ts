import "server-only";
import {
  buildDocumentFolderDeletePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentFolderDeleteRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type DeleteDocumentFolderOptions = {
  folder: Extract<DocumentFolderDeleteRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function deleteDocumentFolder({ folder, sessionId }: DeleteDocumentFolderOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.deleteFolder, buildDocumentFolderDeletePayload(folder));
}
