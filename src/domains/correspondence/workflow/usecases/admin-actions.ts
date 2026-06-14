"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  letterheadInputSchema,
  workflowConditionInputSchema,
  workflowInputFieldInputSchema,
  workflowStepInputSchema,
  workflowTemplateInputSchema,
  workflowTransitionInputSchema,
} from "@/domains/correspondence/workflow/model";
import {
  activateWorkflowTemplate,
  upsertLetterhead,
  upsertWorkflowCondition,
  upsertWorkflowInputField,
  upsertWorkflowStep,
  upsertWorkflowTemplate,
  upsertWorkflowTransition,
} from "@/domains/correspondence/workflow/repository";
import { getCurrentUser } from "@/lib/auth/current-user";

export async function createWorkflowTemplateAction(formData: FormData) {
  await requireWorkflowAdmin();
  const parsed = workflowTemplateInputSchema.parse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
    appliesToLetterType: readString(formData, "appliesToLetterType") || "Incoming",
    version: readString(formData, "version") || "1",
    isActive: formData.has("isActive"),
  });
  const id = await upsertWorkflowTemplate(parsed);
  revalidatePath("/correspondence/workflows");
  redirect(`/correspondence/workflows/${id}`);
}

export async function updateWorkflowTemplateAction(formData: FormData) {
  await requireWorkflowAdmin();
  const parsed = workflowTemplateInputSchema.parse({
    id: readString(formData, "id"),
    name: readString(formData, "name"),
    description: readString(formData, "description"),
    appliesToLetterType: readString(formData, "appliesToLetterType") || "Incoming",
    version: readString(formData, "version") || "1",
    isActive: formData.has("isActive"),
  });
  await upsertWorkflowTemplate(parsed);
  revalidatePath("/correspondence/workflows");
  revalidatePath(`/correspondence/workflows/${parsed.id}`);
}

export async function activateWorkflowTemplateAction(formData: FormData) {
  await requireWorkflowAdmin();
  const templateId = readRequiredString(formData, "templateId");
  await activateWorkflowTemplate(templateId);
  revalidatePath("/correspondence/workflows");
  revalidatePath(`/correspondence/workflows/${templateId}`);
}

export async function upsertWorkflowStepAction(formData: FormData) {
  await requireWorkflowAdmin();
  const parsed = workflowStepInputSchema.parse({
    id: readString(formData, "id") || undefined,
    templateId: readString(formData, "templateId"),
    code: readString(formData, "code"),
    labelFa: readString(formData, "labelFa"),
    orderIndex: readString(formData, "orderIndex") || "0",
    coarseStatus: readString(formData, "coarseStatus") || "In Review",
    actorType: readString(formData, "actorType") || "role",
    actorValue: readString(formData, "actorValue"),
    dueDays: readString(formData, "dueDays"),
    isTerminal: formData.has("isTerminal"),
    requiresSignature: formData.has("requiresSignature"),
  });
  await upsertWorkflowStep({
    id: parsed.id,
    templateId: parsed.templateId,
    code: parsed.code,
    labelFa: parsed.labelFa,
    orderIndex: parsed.orderIndex,
    coarseStatus: parsed.coarseStatus,
    actorType: parsed.actorType,
    actorValue: parsed.actorValue || null,
    dueDays: parsed.dueDays ?? null,
    isTerminal: parsed.isTerminal,
    requiresSignature: parsed.requiresSignature,
  });
  revalidatePath(`/correspondence/workflows/${parsed.templateId}`);
}

export async function upsertWorkflowTransitionAction(formData: FormData) {
  await requireWorkflowAdmin();
  const parsed = workflowTransitionInputSchema.parse({
    id: readString(formData, "id") || undefined,
    templateId: readString(formData, "templateId"),
    fromStepId: readString(formData, "fromStepId"),
    toStepId: readString(formData, "toStepId"),
    actionCode: readString(formData, "actionCode"),
    labelFa: readString(formData, "labelFa"),
    requiresReason: formData.has("requiresReason"),
    requiresSignature: formData.has("requiresSignature"),
    assignmentMode: readString(formData, "assignmentMode") || "target_step_actor",
    sortOrder: readString(formData, "sortOrder") || "0",
  });
  await upsertWorkflowTransition({
    id: parsed.id,
    templateId: parsed.templateId,
    fromStepId: parsed.fromStepId,
    toStepId: parsed.toStepId,
    actionCode: parsed.actionCode,
    labelFa: parsed.labelFa,
    requiresReason: parsed.requiresReason,
    requiresSignature: parsed.requiresSignature,
    assignmentMode: parsed.assignmentMode,
    sortOrder: parsed.sortOrder,
  });
  revalidatePath(`/correspondence/workflows/${parsed.templateId}`);
}

export async function upsertWorkflowConditionAction(formData: FormData) {
  await requireWorkflowAdmin();
  const templateId = readRequiredString(formData, "templateId");
  const parsed = workflowConditionInputSchema.parse({
    id: readString(formData, "id") || undefined,
    transitionId: readString(formData, "transitionId"),
    fieldName: readString(formData, "fieldName"),
    operator: readString(formData, "operator"),
    valueText: readString(formData, "valueText"),
    priority: readString(formData, "priority") || "0",
    enabled: formData.has("enabled"),
  });
  await upsertWorkflowCondition(parsed);
  revalidatePath(`/correspondence/workflows/${templateId}`);
}

export async function upsertWorkflowInputFieldAction(formData: FormData) {
  await requireWorkflowAdmin();
  const templateId = readRequiredString(formData, "templateId");
  const parsed = workflowInputFieldInputSchema.parse({
    id: readString(formData, "id") || undefined,
    transitionId: readString(formData, "transitionId"),
    fieldName: readString(formData, "fieldName"),
    labelFa: readString(formData, "labelFa"),
    fieldType: readString(formData, "fieldType") || "textarea",
    required: formData.has("required"),
    optionsText: readString(formData, "optionsText"),
    sortOrder: readString(formData, "sortOrder") || "0",
  });
  await upsertWorkflowInputField({
    id: parsed.id,
    transitionId: parsed.transitionId,
    fieldName: parsed.fieldName,
    labelFa: parsed.labelFa,
    fieldType: parsed.fieldType,
    required: parsed.required,
    options: parsed.optionsText.split("\n").map((value) => value.trim()).filter(Boolean),
    sortOrder: parsed.sortOrder,
  });
  revalidatePath(`/correspondence/workflows/${templateId}`);
}

export async function upsertLetterheadAction(formData: FormData) {
  await requireWorkflowAdmin();
  const parsed = letterheadInputSchema.parse({
    id: readString(formData, "id") || undefined,
    name: readString(formData, "name"),
    titleFa: readString(formData, "titleFa"),
    headerHtml: readString(formData, "headerHtml"),
    footerHtml: readString(formData, "footerHtml"),
    isDefault: formData.has("isDefault"),
    active: formData.has("active"),
  });
  await upsertLetterhead(parsed);
  revalidatePath("/correspondence/letterheads");
}

export async function requireWorkflowAdmin() {
  const user = await getCurrentUser();
  if (!user || (!user.roles.includes("System Manager") && !user.roles.includes("PKSP Correspondence Manager"))) {
    throw new Error("برای مدیریت workflow مکاتبات دسترسی مدیر لازم است.");
  }
  return user;
}

function readString(formData: FormData, key: string) {
  return formData.get(key)?.toString().trim() ?? "";
}

function readRequiredString(formData: FormData, key: string) {
  const value = readString(formData, key);
  if (!value) {
    throw new Error(`${key} is required.`);
  }
  return value;
}
