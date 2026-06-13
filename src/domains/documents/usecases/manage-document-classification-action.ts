"use server";

import { revalidatePath } from "next/cache";
import { createDocumentClassification } from "@/domains/documents/adapters/frappe/create-document-classification";
import { deleteDocumentClassification } from "@/domains/documents/adapters/frappe/delete-document-classification";
import { updateDocumentClassification } from "@/domains/documents/adapters/frappe/update-document-classification";
import { documentsCopy } from "@/domains/documents/copy";
import {
  validateDocumentClassificationCreateInput,
  validateDocumentClassificationDeleteInput,
  validateDocumentClassificationUpdateInput,
} from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentClassificationActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};
type DocumentClassificationSessionResult = { status: "ok"; sessionId: string } | { status: "error"; messageFa: string };

export async function createDocumentClassificationAction(
  _state: DocumentClassificationActionState,
  formData: FormData,
): Promise<DocumentClassificationActionState> {
  const validation = validateDocumentClassificationCreateInput({
    label: formData.get("label")?.toString(),
    scheme: formData.get("scheme")?.toString(),
    description: formData.get("description")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentClassificationSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await createDocumentClassification({ classification: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.classifications.createSuccess };
}

export async function updateDocumentClassificationAction(
  _state: DocumentClassificationActionState,
  formData: FormData,
): Promise<DocumentClassificationActionState> {
  const validation = validateDocumentClassificationUpdateInput({
    classificationId: formData.get("classificationId")?.toString(),
    label: formData.get("label")?.toString(),
    scheme: formData.get("scheme")?.toString(),
    description: formData.get("description")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentClassificationSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await updateDocumentClassification({ classification: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.classifications.updateSuccess };
}

export async function deleteDocumentClassificationAction(
  _state: DocumentClassificationActionState,
  formData: FormData,
): Promise<DocumentClassificationActionState> {
  const validation = validateDocumentClassificationDeleteInput({
    classificationId: formData.get("classificationId")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentClassificationSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await deleteDocumentClassification({ classification: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.classifications.deleteSuccess };
}

async function resolveDocumentClassificationSession(): Promise<DocumentClassificationSessionResult> {
  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.classifications.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.classifications.loginRequired };
  }

  return { status: "ok", sessionId: session.sid };
}
