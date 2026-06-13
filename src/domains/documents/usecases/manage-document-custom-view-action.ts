"use server";

import { revalidatePath } from "next/cache";
import { createDocumentCustomView } from "@/domains/documents/adapters/frappe/create-document-custom-view";
import { deleteDocumentCustomView } from "@/domains/documents/adapters/frappe/delete-document-custom-view";
import { updateDocumentCustomView } from "@/domains/documents/adapters/frappe/update-document-custom-view";
import { documentsCopy } from "@/domains/documents/copy";
import {
  validateDocumentCustomViewCreateInput,
  validateDocumentCustomViewDeleteInput,
  validateDocumentCustomViewUpdateInput,
  type RawDocumentsListFilters,
} from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentCustomViewActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};
type DocumentCustomViewSessionResult = { status: "ok"; sessionId: string } | { status: "error"; messageFa: string };

export async function createDocumentCustomViewAction(
  _state: DocumentCustomViewActionState,
  formData: FormData,
): Promise<DocumentCustomViewActionState> {
  const validation = validateDocumentCustomViewCreateInput({
    label: formData.get("label")?.toString(),
    description: formData.get("description")?.toString(),
    isShared: formData.get("isShared")?.toString(),
    filters: readCustomViewFilterSnapshot(formData),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentCustomViewSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await createDocumentCustomView({ view: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.views.createSuccess };
}

export async function updateDocumentCustomViewAction(
  _state: DocumentCustomViewActionState,
  formData: FormData,
): Promise<DocumentCustomViewActionState> {
  const validation = validateDocumentCustomViewUpdateInput({
    viewId: formData.get("viewId")?.toString(),
    label: formData.get("label")?.toString(),
    description: formData.get("description")?.toString(),
    isShared: formData.get("isShared")?.toString(),
    reason: formData.get("reason")?.toString(),
    filters: readCustomViewFilterSnapshot(formData),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentCustomViewSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await updateDocumentCustomView({ view: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.views.updateSuccess };
}

export async function deleteDocumentCustomViewAction(
  _state: DocumentCustomViewActionState,
  formData: FormData,
): Promise<DocumentCustomViewActionState> {
  const validation = validateDocumentCustomViewDeleteInput({
    viewId: formData.get("viewId")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentCustomViewSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await deleteDocumentCustomView({ view: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.views.deleteSuccess };
}

function readCustomViewFilterSnapshot(formData: FormData): RawDocumentsListFilters {
  return {
    query: formData.get("query")?.toString(),
    category: formData.get("category")?.toString(),
    archiveState: formData.get("archiveState")?.toString(),
    owner: formData.get("owner")?.toString(),
    folder: formData.get("folder")?.toString(),
    tag: formData.get("tag")?.toString(),
    retentionFrom: formData.get("retentionFrom")?.toString(),
    retentionTo: formData.get("retentionTo")?.toString(),
    sortBy: formData.get("sortBy")?.toString(),
    sortDir: formData.get("sortDir")?.toString(),
  };
}

async function resolveDocumentCustomViewSession(): Promise<DocumentCustomViewSessionResult> {
  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.views.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.views.loginRequired };
  }

  return { status: "ok", sessionId: session.sid };
}
