"use server";

import { revalidatePath } from "next/cache";
import { createDocumentFormTemplate } from "@/domains/documents/adapters/frappe/create-document-form-template";
import { retireDocumentFormTemplate } from "@/domains/documents/adapters/frappe/retire-document-form-template";
import { updateDocumentFormTemplate } from "@/domains/documents/adapters/frappe/update-document-form-template";
import { documentsCopy } from "@/domains/documents/copy";
import {
  validateDocumentFormTemplateCreateInput,
  validateDocumentFormTemplateRetireInput,
  validateDocumentFormTemplateUpdateInput,
  type RawDocumentFormTemplateFieldsInput,
} from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentFormTemplateActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};
type DocumentFormTemplateSessionResult = { status: "ok"; sessionId: string } | { status: "error"; messageFa: string };

export async function createDocumentFormTemplateAction(
  _state: DocumentFormTemplateActionState,
  formData: FormData,
): Promise<DocumentFormTemplateActionState> {
  const validation = validateDocumentFormTemplateCreateInput(readDocumentFormTemplateFields(formData));

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentFormTemplateSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await createDocumentFormTemplate({ template: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.formTemplates.createSuccess };
}

export async function updateDocumentFormTemplateAction(
  _state: DocumentFormTemplateActionState,
  formData: FormData,
): Promise<DocumentFormTemplateActionState> {
  const validation = validateDocumentFormTemplateUpdateInput({
    ...readDocumentFormTemplateFields(formData),
    templateId: formData.get("templateId")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentFormTemplateSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await updateDocumentFormTemplate({ template: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.formTemplates.updateSuccess };
}

export async function retireDocumentFormTemplateAction(
  _state: DocumentFormTemplateActionState,
  formData: FormData,
): Promise<DocumentFormTemplateActionState> {
  const validation = validateDocumentFormTemplateRetireInput({
    templateId: formData.get("templateId")?.toString(),
    reason: formData.get("reason")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const session = await resolveDocumentFormTemplateSession();
  if (session.status === "error") {
    return session;
  }

  try {
    await retireDocumentFormTemplate({ template: validation, sessionId: session.sessionId });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidatePath("/documents");
  return { status: "success", messageFa: documentsCopy.formTemplates.retireSuccess };
}

function readDocumentFormTemplateFields(formData: FormData): RawDocumentFormTemplateFieldsInput {
  return {
    label: formData.get("label")?.toString(),
    description: formData.get("description")?.toString(),
    category: formData.get("category")?.toString(),
    version: formData.get("version")?.toString(),
    status: formData.get("status")?.toString(),
    sectionId: formData.get("sectionId")?.toString(),
    section: formData.get("section")?.toString(),
    fieldId: formData.get("fieldId")?.toString(),
    fieldLabel: formData.get("fieldLabel")?.toString(),
    fieldType: formData.get("fieldType")?.toString(),
    required: formData.get("required")?.toString(),
    validation: formData.get("validation")?.toString(),
    visibilityRule: formData.get("visibilityRule")?.toString(),
    optionsText: formData.get("optionsText")?.toString(),
  };
}

async function resolveDocumentFormTemplateSession(): Promise<DocumentFormTemplateSessionResult> {
  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.formTemplates.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.formTemplates.loginRequired };
  }

  return { status: "ok", sessionId: session.sid };
}
