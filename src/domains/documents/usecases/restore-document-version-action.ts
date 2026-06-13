"use server";

import { revalidatePath } from "next/cache";
import { restoreDocumentVersion } from "@/domains/documents/adapters/frappe/restore-document-version";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentVersionRestoreInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentVersionRestoreActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function restoreDocumentVersionAction(
  _state: DocumentVersionRestoreActionState,
  formData: FormData,
): Promise<DocumentVersionRestoreActionState> {
  const validation = validateDocumentVersionRestoreInput({
    documentName: formData.get("documentName")?.toString(),
    versionId: formData.get("versionId")?.toString(),
    versionLabel: formData.get("versionLabel")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.versionRestore.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.versionRestore.loginRequired };
  }

  try {
    await restoreDocumentVersion({ versionRestore: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.versionRestore.success };
}
