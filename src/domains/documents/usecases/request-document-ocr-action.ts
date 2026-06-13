"use server";

import { revalidatePath } from "next/cache";
import { requestDocumentOcr } from "@/domains/documents/adapters/frappe/request-document-ocr";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentOcrRequestInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentOcrRequestActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function requestDocumentOcrAction(
  _state: DocumentOcrRequestActionState,
  formData: FormData,
): Promise<DocumentOcrRequestActionState> {
  const validation = validateDocumentOcrRequestInput({
    documentName: formData.get("documentName")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.ocr.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.ocr.loginRequired };
  }

  try {
    await requestDocumentOcr({ request: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.ocr.success };
}
