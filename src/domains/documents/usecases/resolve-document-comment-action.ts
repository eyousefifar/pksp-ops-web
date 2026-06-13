"use server";

import { revalidatePath } from "next/cache";
import { resolveDocumentComment } from "@/domains/documents/adapters/frappe/resolve-document-comment";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentCommentResolveInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentCommentResolveActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function resolveDocumentCommentAction(
  _state: DocumentCommentResolveActionState,
  formData: FormData,
): Promise<DocumentCommentResolveActionState> {
  const validation = validateDocumentCommentResolveInput({
    documentName: formData.get("documentName")?.toString(),
    commentId: formData.get("commentId")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.comments.resolveErpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.comments.resolveLoginRequired };
  }

  try {
    await resolveDocumentComment({ comment: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.comments.resolveSuccess };
}
