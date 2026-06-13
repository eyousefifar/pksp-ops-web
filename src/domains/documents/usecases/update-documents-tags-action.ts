"use server";

import { revalidatePath } from "next/cache";
import { updateDocumentsTags } from "@/domains/documents/adapters/frappe/update-documents-tags";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentsTagsInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentsTagsActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function updateDocumentsTagsAction(
  _state: DocumentsTagsActionState,
  formData: FormData,
): Promise<DocumentsTagsActionState> {
  const validation = validateDocumentsTagsInput({
    documentNames: formData.get("documentNames")?.toString(),
    mode: formData.get("mode")?.toString(),
    tagsText: formData.get("tagsText")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.bulkTags.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.bulkTags.loginRequired };
  }

  try {
    await updateDocumentsTags({ tagsUpdate: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  for (const documentName of validation.documentNames) {
    revalidatePath(`/documents/${documentName}`);
  }

  return { status: "success", messageFa: documentsCopy.bulkTags.success };
}
