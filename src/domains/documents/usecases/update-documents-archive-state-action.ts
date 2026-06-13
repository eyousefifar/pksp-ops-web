"use server";

import { revalidatePath } from "next/cache";
import { updateDocumentsArchiveState } from "@/domains/documents/adapters/frappe/update-documents-archive-state";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentsArchiveStateInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentsArchiveStateActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function updateDocumentsArchiveStateAction(
  _state: DocumentsArchiveStateActionState,
  formData: FormData,
): Promise<DocumentsArchiveStateActionState> {
  const validation = validateDocumentsArchiveStateInput({
    documentNames: formData.get("documentNames")?.toString(),
    archiveState: formData.get("archiveState")?.toString(),
    retentionAt: formData.get("retentionAt")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.bulkArchive.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.bulkArchive.loginRequired };
  }

  try {
    await updateDocumentsArchiveState({ archiveStateUpdate: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  for (const documentName of validation.documentNames) {
    revalidatePath(`/documents/${documentName}`);
  }

  return { status: "success", messageFa: documentsCopy.bulkArchive.success };
}
