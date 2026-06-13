import "server-only";
import {
  buildDocumentFolderRenamePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentFolderRenameRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type RenameDocumentFolderOptions = {
  folder: Extract<DocumentFolderRenameRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function renameDocumentFolder({ folder, sessionId }: RenameDocumentFolderOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.renameFolder, buildDocumentFolderRenamePayload(folder));
}
