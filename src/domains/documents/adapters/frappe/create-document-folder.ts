import "server-only";
import {
  buildDocumentFolderCreatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentFolderCreateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type CreateDocumentFolderOptions = {
  folder: Extract<DocumentFolderCreateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function createDocumentFolder({ folder, sessionId }: CreateDocumentFolderOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.createFolder, buildDocumentFolderCreatePayload(folder));
}
