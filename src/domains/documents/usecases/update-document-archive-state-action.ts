"use server";

import { revalidatePath } from "next/cache";
import { updateDocumentArchiveState } from "@/domains/documents/adapters/frappe/update-document-archive-state";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentArchiveStateInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentArchiveStateActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function updateDocumentArchiveStateAction(
  _state: DocumentArchiveStateActionState,
  formData: FormData,
): Promise<DocumentArchiveStateActionState> {
  const validation = validateDocumentArchiveStateInput({
    documentName: formData.get("documentName")?.toString(),
    archiveState: formData.get("archiveState")?.toString(),
    retentionAt: formData.get("retentionAt")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.archiveControl.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.archiveControl.loginRequired };
  }

  try {
    await updateDocumentArchiveState({ archiveStateUpdate: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.archiveControl.success };
}
