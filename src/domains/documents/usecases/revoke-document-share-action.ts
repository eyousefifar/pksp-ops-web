"use server";

import { revalidatePath } from "next/cache";
import { revokeDocumentShare } from "@/domains/documents/adapters/frappe/revoke-document-share";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentShareRevokeInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentShareRevokeActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function revokeDocumentShareAction(
  _state: DocumentShareRevokeActionState,
  formData: FormData,
): Promise<DocumentShareRevokeActionState> {
  const validation = validateDocumentShareRevokeInput({
    documentName: formData.get("documentName")?.toString(),
    shareId: formData.get("shareId")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.share.revokeErpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.share.revokeLoginRequired };
  }

  try {
    await revokeDocumentShare({ revoke: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.share.revokeSuccess };
}
