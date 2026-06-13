"use server";

import { revalidatePath } from "next/cache";
import { createDocumentFolder } from "@/domains/documents/adapters/frappe/create-document-folder";
import { deleteDocumentFolder } from "@/domains/documents/adapters/frappe/delete-document-folder";
import { renameDocumentFolder } from "@/domains/documents/adapters/frappe/rename-document-folder";
import { documentsCopy } from "@/domains/documents/copy";
import {
  validateDocumentFolderCreateInput,
  validateDocumentFolderDeleteInput,
  validateDocumentFolderRenameInput,
} from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentFolderActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};
type DocumentFolderSessionResult = { status: "ok"; sessionId: string } | { status: "error"; messageFa: string };

export async function createDocumentFolderAction(
  _state: DocumentFolderActionState,
  formData: FormData,
): Promise<DocumentFolderActionState> {
  const validation = validateDocumentFolderCreateInput({
    folderPath: formData.get("folderPath")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentFolderSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await createDocumentFolder({ folder: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.library.createSuccess };
}

export async function renameDocumentFolderAction(
  _state: DocumentFolderActionState,
  formData: FormData,
): Promise<DocumentFolderActionState> {
  const validation = validateDocumentFolderRenameInput({
    folderPath: formData.get("folderPath")?.toString(),
    newFolderPath: formData.get("newFolderPath")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentFolderSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await renameDocumentFolder({ folder: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.library.renameSuccess };
}

export async function deleteDocumentFolderAction(
  _state: DocumentFolderActionState,
  formData: FormData,
): Promise<DocumentFolderActionState> {
  const validation = validateDocumentFolderDeleteInput({
    folderPath: formData.get("folderPath")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentFolderSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await deleteDocumentFolder({ folder: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.library.deleteSuccess };
}

async function resolveDocumentFolderSession(): Promise<DocumentFolderSessionResult> {
  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.library.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.library.loginRequired };
  }

  return { status: "ok", sessionId: session.sid };
}
