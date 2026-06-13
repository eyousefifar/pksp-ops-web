"use server";

import { revalidatePath } from "next/cache";
import { updateDocumentFinalStatus } from "@/domains/documents/adapters/frappe/update-document-final-status";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentFinalStatusInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentFinalStatusActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function updateDocumentFinalStatusAction(
  _state: DocumentFinalStatusActionState,
  formData: FormData,
): Promise<DocumentFinalStatusActionState> {
  const validation = validateDocumentFinalStatusInput({
    documentName: formData.get("documentName")?.toString(),
    finalStatus: formData.get("finalStatus")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.finalStatusControl.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.finalStatusControl.loginRequired };
  }

  try {
    await updateDocumentFinalStatus({ finalStatusUpdate: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.finalStatusControl.success };
}
