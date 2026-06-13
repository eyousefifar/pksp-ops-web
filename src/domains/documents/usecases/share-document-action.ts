"use server";

import { revalidatePath } from "next/cache";
import { shareDocument } from "@/domains/documents/adapters/frappe/share-document";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentShareInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentShareActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function shareDocumentAction(_state: DocumentShareActionState, formData: FormData): Promise<DocumentShareActionState> {
  const validation = validateDocumentShareInput({
    documentName: formData.get("documentName")?.toString(),
    recipient: formData.get("recipient")?.toString(),
    expiresAt: formData.get("expiresAt")?.toString(),
    message: formData.get("message")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.share.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.share.loginRequired };
  }

  try {
    await shareDocument({ share: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.share.success };
}
