"use server";

import { revalidatePath } from "next/cache";
import { applyDocumentDigitalStamp } from "@/domains/documents/adapters/frappe/apply-document-digital-stamp";
import { reverseDocumentDigitalStamp } from "@/domains/documents/adapters/frappe/reverse-document-digital-stamp";
import { documentsCopy } from "@/domains/documents/copy";
import {
  validateDocumentDigitalStampApplyInput,
  validateDocumentDigitalStampReverseInput,
} from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentDigitalStampActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};
type DocumentDigitalStampSessionResult = { status: "ok"; sessionId: string } | { status: "error"; messageFa: string };

export async function applyDocumentDigitalStampAction(
  _state: DocumentDigitalStampActionState,
  formData: FormData,
): Promise<DocumentDigitalStampActionState> {
  const validation = validateDocumentDigitalStampApplyInput({
    documentName: formData.get("documentName")?.toString(),
    stampId: formData.get("stampId")?.toString(),
    retentionAt: formData.get("retentionAt")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentDigitalStampSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await applyDocumentDigitalStamp({ stamp: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.digitalStamp.applySuccess };
}

export async function reverseDocumentDigitalStampAction(
  _state: DocumentDigitalStampActionState,
  formData: FormData,
): Promise<DocumentDigitalStampActionState> {
  const validation = validateDocumentDigitalStampReverseInput({
    documentName: formData.get("documentName")?.toString(),
    stampId: formData.get("stampId")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentDigitalStampSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await reverseDocumentDigitalStamp({ stamp: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  revalidatePath(`/documents/${validation.documentName}`);
  return { status: "success", messageFa: documentsCopy.digitalStamp.reverseSuccess };
}

async function resolveDocumentDigitalStampSession(): Promise<DocumentDigitalStampSessionResult> {
  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.digitalStamp.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.digitalStamp.loginRequired };
  }

  return { status: "ok", sessionId: session.sid };
}
