"use server";

import { revalidatePath } from "next/cache";
import { uploadDocumentVersion } from "@/domains/documents/adapters/frappe/upload-document-version";
import { documentsCopy } from "@/domains/documents/copy";
import { type DocumentUploadedVersion, validateDocumentUploadCandidate } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentUploadActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
  uploadedVersion?: DocumentUploadedVersion;
};

export async function uploadDocumentVersionAction(
  _state: DocumentUploadActionState,
  formData: FormData,
): Promise<DocumentUploadActionState> {
  const file = readUploadFile(formData.get("file"));
  const validation = validateDocumentUploadCandidate({
    documentName: formData.get("documentName")?.toString(),
    fileName: file?.name,
    fileSize: file?.size,
    comment: formData.get("comment")?.toString(),
    isFirstVersion: formData.get("isFirstVersion")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  if (!file) {
    return { status: "error", messageFa: "انتخاب فایل الزامی است." };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.upload.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.upload.loginRequired };
  }

  let uploadedVersion: DocumentUploadedVersion | null = null;
  try {
    uploadedVersion = await uploadDocumentVersion({ upload: validation, file, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return {
    status: "success",
    messageFa: validation.isFirstVersion ? documentsCopy.upload.firstVersionSuccess : documentsCopy.upload.success,
    ...(uploadedVersion ? { uploadedVersion } : {}),
  };
}

function readUploadFile(value: FormDataEntryValue | null): File | null {
  return typeof File !== "undefined" && value instanceof File ? value : null;
}
