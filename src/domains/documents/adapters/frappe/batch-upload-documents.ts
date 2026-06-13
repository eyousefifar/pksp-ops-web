import "server-only";
import {
  buildDocumentBatchUploadMetadataPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import {
  documentBatchUploadResultSchema,
  type DocumentBatchUploadRequest,
  type DocumentBatchUploadResult,
} from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";
import { toFrappeUploadBlob } from "@/domains/documents/adapters/frappe/upload-file-bytes";

type BatchUploadDocumentsOptions = {
  upload: Extract<DocumentBatchUploadRequest, { status: "ok" }>;
  files: File[];
  sessionId?: string;
};

export async function batchUploadDocuments({
  upload,
  files,
  sessionId,
}: BatchUploadDocumentsOptions): Promise<DocumentBatchUploadResult> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(documentsFrappeMethods.batchUpload, await buildDocumentBatchUploadFormData(upload, files));

  return documentBatchUploadResultSchema.parse(response ?? {});
}

async function buildDocumentBatchUploadFormData(upload: Extract<DocumentBatchUploadRequest, { status: "ok" }>, files: File[]) {
  const body = new FormData();
  body.set("metadata", JSON.stringify(buildDocumentBatchUploadMetadataPayload(upload)));

  for (const file of files) {
    body.append("files", await toFrappeUploadBlob(file), file.name);
  }

  return body;
}
