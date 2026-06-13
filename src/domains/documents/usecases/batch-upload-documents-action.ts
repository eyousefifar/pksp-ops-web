"use server";

import { revalidatePath } from "next/cache";
import { batchUploadDocuments } from "@/domains/documents/adapters/frappe/batch-upload-documents";
import { documentsCopy } from "@/domains/documents/copy";
import { type DocumentBatchUploadResult, validateDocumentBatchUploadInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentBatchUploadActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
  result?: DocumentBatchUploadResult;
};

export async function batchUploadDocumentsAction(
  _state: DocumentBatchUploadActionState,
  formData: FormData,
): Promise<DocumentBatchUploadActionState> {
  const files = readBatchFiles(formData.getAll("files"));
  const validation = validateDocumentBatchUploadInput({
    title: formData.get("title")?.toString(),
    category: formData.get("category")?.toString(),
    owner: formData.get("owner")?.toString(),
    department: formData.get("department")?.toString(),
    project: formData.get("project")?.toString(),
    folder: formData.get("folder")?.toString(),
    classification: formData.get("classification")?.toString(),
    tagsText: formData.get("tagsText")?.toString(),
    description: formData.get("description")?.toString(),
    relatedRecord: formData.get("relatedRecord")?.toString(),
    impactNote: formData.get("impactNote")?.toString(),
    namingMode: formData.get("namingMode")?.toString(),
    reason: formData.get("reason")?.toString(),
    files: files.map((file) => ({ fileName: file.name, fileSize: file.size })),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.batchUpload.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.batchUpload.loginRequired };
  }

  try {
    const result = await batchUploadDocuments({ upload: validation, files, sessionId: session.sid });
    revalidatePath("/documents");

    return {
      status: "success",
      messageFa: documentsCopy.batchUpload.success
        .replace("{accepted}", new Intl.NumberFormat("fa-IR").format(result.acceptedCount))
        .replace("{failed}", new Intl.NumberFormat("fa-IR").format(result.failedCount)),
      result,
    };
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }
}

function readBatchFiles(values: FormDataEntryValue[]) {
  return values.filter((value): value is File => typeof File !== "undefined" && value instanceof File);
}
