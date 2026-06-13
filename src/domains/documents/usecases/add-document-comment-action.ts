"use server";

import { revalidatePath } from "next/cache";
import { addDocumentComment } from "@/domains/documents/adapters/frappe/add-document-comment";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentCommentCreateInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentCommentActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function addDocumentCommentAction(
  _state: DocumentCommentActionState,
  formData: FormData,
): Promise<DocumentCommentActionState> {
  const validation = validateDocumentCommentCreateInput({
    documentName: formData.get("documentName")?.toString(),
    body: formData.get("body")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.comments.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.comments.loginRequired };
  }

  try {
    await addDocumentComment({ comment: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.comments.success };
}
