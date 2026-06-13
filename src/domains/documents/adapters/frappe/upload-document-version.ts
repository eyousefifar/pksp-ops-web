import "server-only";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import {
  documentUploadedVersionSchema,
  type DocumentUploadedVersion,
  type DocumentUploadValidation,
} from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";
import { toFrappeUploadBlob } from "@/domains/documents/adapters/frappe/upload-file-bytes";

type UploadDocumentVersionOptions = {
  upload: Extract<DocumentUploadValidation, { status: "ok" }>;
  file: File;
  sessionId?: string;
};

export async function uploadDocumentVersion({ upload, file, sessionId }: UploadDocumentVersionOptions): Promise<DocumentUploadedVersion | null> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(documentsFrappeMethods.uploadVersion, await buildDocumentUploadFormData(upload, file));

  return parseUploadedVersionResponse(response);
}

async function buildDocumentUploadFormData(upload: Extract<DocumentUploadValidation, { status: "ok" }>, file: File) {
  const body = new FormData();
  body.set("document_name", upload.documentName);
  body.set("file", await toFrappeUploadBlob(file), file.name);
  body.set("is_first_version", upload.isFirstVersion ? "1" : "0");

  if (upload.comment) {
    body.set("comment", upload.comment);
  }

  return body;
}


function parseUploadedVersionResponse(response: unknown) {
  if (response === null || response === undefined) {
    return null;
  }

  return documentUploadedVersionSchema.parse(response);
}
