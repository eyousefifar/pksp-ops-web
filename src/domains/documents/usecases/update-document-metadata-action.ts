"use server";

import { revalidatePath } from "next/cache";
import { updateDocumentMetadata } from "@/domains/documents/adapters/frappe/update-document-metadata";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentMetadataInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentMetadataActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function updateDocumentMetadataAction(
  _state: DocumentMetadataActionState,
  formData: FormData,
): Promise<DocumentMetadataActionState> {
  const validation = validateDocumentMetadataInput({
    documentName: formData.get("documentName")?.toString(),
    title: formData.get("title")?.toString(),
    category: formData.get("category")?.toString(),
    owner: formData.get("owner")?.toString(),
    department: formData.get("department")?.toString(),
    project: formData.get("project")?.toString(),
    folder: formData.get("folder")?.toString(),
    classification: formData.get("classification")?.toString(),
    tagsText: formData.get("tagsText")?.toString(),
    description: formData.get("description")?.toString(),
    relatedRecord: formData.get("relatedRecord")?.toString(),
    impactNote: formData.get("impactNote")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.metadataEdit.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.metadataEdit.loginRequired };
  }

  try {
    await updateDocumentMetadata({ metadata: validation, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.metadataEdit.success };
}
