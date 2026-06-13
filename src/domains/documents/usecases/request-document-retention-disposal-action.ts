"use server";

import { revalidatePath } from "next/cache";
import { requestDocumentRetentionDisposal } from "@/domains/documents/adapters/frappe/request-document-retention-disposal";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentRetentionDisposalInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentRetentionDisposalActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function requestDocumentRetentionDisposalAction(
  _state: DocumentRetentionDisposalActionState,
  formData: FormData,
): Promise<DocumentRetentionDisposalActionState> {
  const validation = validateDocumentRetentionDisposalInput({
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
    return { status: "error", messageFa: documentsCopy.retentionDisposal.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.retentionDisposal.loginRequired };
  }

  try {
    await requestDocumentRetentionDisposal({ request: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.retentionDisposal.success };
}
