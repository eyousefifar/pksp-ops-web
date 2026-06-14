"use server";

import { revalidatePath } from "next/cache";
import { getLetterDetail } from "@/domains/correspondence/adapters/frappe/get-letter-detail";
import { correspondenceLetterSchema } from "@/domains/correspondence/model";
import { uploadLetterAttachment } from "@/domains/correspondence/workflow/adapters/frappe/letter-attachments";
import { syncLetterWorkflowToFrappe, type WorkflowSyncStatus } from "@/domains/correspondence/workflow/adapters/frappe/letter-workflow-sync";
import { getAvailableWorkflowActions, validateRequiredActionFields } from "@/domains/correspondence/workflow/engine";
import type { WorkflowActionResult } from "@/domains/correspondence/workflow/model";
import {
  applyWorkflowTransition,
  getLetterWorkflowState,
  startLetterWorkflow,
} from "@/domains/correspondence/workflow/repository";
import { validateSignatureDataUrl } from "@/domains/correspondence/workflow/signature";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type LetterAttachmentActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
};

export async function startLetterWorkflowFormAction(
  _state: WorkflowActionResult,
  formData: FormData,
): Promise<WorkflowActionResult> {
  return startLetterWorkflowAction({
    letterName: readString(formData, "letterName"),
    templateId: readString(formData, "templateId"),
  });
}

export async function startLetterWorkflowAction(input: {
  letterName: string;
  templateId: string;
}): Promise<WorkflowActionResult> {
  const actor = await resolveActor();
  if (!actor) {
    return { success: false, messageFa: "برای شروع workflow باید وارد سامانه شوید.", letterName: input.letterName };
  }

  const workflow = await startLetterWorkflow({
    letterName: input.letterName,
    templateId: input.templateId,
    actorUser: actor.email,
    actorName: actor.fullName,
    actorRoles: actor.roles,
  });

  if (!workflow) {
    return { success: false, messageFa: "شروع workflow نامه با خطا مواجه شد.", letterName: input.letterName };
  }

  let syncStatus: WorkflowSyncStatus = "workflow_only";
  const session = await readAuthSession();
  if (session?.sid) {
    try {
      syncStatus = await syncLetterWorkflowToFrappe({
        sessionId: session.sid,
        letterName: input.letterName,
        status: workflow.instance.coarseStatus,
        assignment: workflow.currentAssignment,
        actionLabel: "شروع workflow",
      });
    } catch {
      syncStatus = "erpnext_failed";
    }
  }

  const letter = await loadLetter(input.letterName);
  const availableActions = getAvailableWorkflowActions(workflow, letter, actor);
  revalidateCorrespondence(input.letterName);

  return {
    success: true,
    messageFa: "workflow نامه شروع شد.",
    letterName: input.letterName,
    currentStep: workflow.currentStep.labelFa,
    currentOwner: workflow.instance.currentOwnerUser ?? workflow.instance.currentOwnerRole ?? workflow.instance.currentOwnerDepartment,
    availableActions,
    syncStatus,
  };
}

export async function performLetterWorkflowAction(
  _state: WorkflowActionResult,
  formData: FormData,
): Promise<WorkflowActionResult> {
  const letterName = readString(formData, "letterName");
  const transitionId = readString(formData, "transitionId");
  const reason = readString(formData, "reason");
  const selectedUser = readString(formData, "selectedUser");
  const selectedRole = readString(formData, "selectedRole");

  const actor = await resolveActor();
  const session = await readAuthSession();
  if (!actor || !session?.sid) {
    return { success: false, messageFa: "برای انجام اقدام workflow باید وارد سامانه شوید.", letterName };
  }

  const letter = await loadLetter(letterName);
  const workflow = await getLetterWorkflowState(letterName);
  if (!workflow) {
    return { success: false, messageFa: "برای این نامه workflow فعالی پیدا نشد.", letterName };
  }

  const availableActions = getAvailableWorkflowActions(workflow, letter, actor);
  const action = availableActions.find((candidate) => candidate.transitionId === transitionId);
  const transition = workflow.definition.transitions.find((candidate) => candidate.id === transitionId);
  const toStep = workflow.definition.steps.find((step) => step.id === transition?.toStepId);

  if (!action || !transition || !toStep) {
    return { success: false, messageFa: "این اقدام برای شما یا این مرحله مجاز نیست.", letterName, availableActions };
  }

  if (action.requiresReason && !reason) {
    return { success: false, messageFa: "ثبت دلیل برای این اقدام الزامی است.", letterName, availableActions };
  }

  if (action.assignmentMode === "selected_user" && !selectedUser) {
    return { success: false, messageFa: "انتخاب کاربر مقصد الزامی است.", letterName, availableActions };
  }
  if (action.assignmentMode === "selected_role" && !selectedRole) {
    return { success: false, messageFa: "انتخاب نقش مقصد الزامی است.", letterName, availableActions };
  }

  const details = readActionDetails(formData);
  const missing = validateRequiredActionFields(action, details);
  if (missing.length > 0) {
    return { success: false, messageFa: `تکمیل ${missing.join("، ")} الزامی است.`, letterName, availableActions };
  }

  let signature;
  if (action.requiresSignature) {
    try {
      signature = validateSignatureDataUrl(readString(formData, "signatureDataUrl"));
    } catch (error) {
      return {
        success: false,
        messageFa: error instanceof Error ? error.message : "امضای تصویری معتبر نیست.",
        letterName,
        availableActions,
      };
    }
  }

  const nextWorkflow = await applyWorkflowTransition({
    workflow,
    transition,
    toStep,
    actorUser: actor.email,
    actorName: actor.fullName,
    actorRoles: actor.roles,
    reason: reason || null,
    details,
    selectedUser,
    selectedRole,
    signature,
  });

  if (!nextWorkflow) {
    return { success: false, messageFa: "ثبت اقدام workflow با خطا مواجه شد.", letterName };
  }

  let syncStatus: WorkflowSyncStatus = "workflow_only";
  try {
    syncStatus = await syncLetterWorkflowToFrappe({
      sessionId: session.sid,
      letterName,
      status: nextWorkflow.instance.coarseStatus,
      assignment: nextWorkflow.currentAssignment,
      actionLabel: action.labelFa,
    });
  } catch {
    syncStatus = "erpnext_failed";
  }

  const refreshedLetter = await loadLetter(letterName);
  const refreshedActions = getAvailableWorkflowActions(nextWorkflow, refreshedLetter, actor);
  revalidateCorrespondence(letterName);

  return {
    success: true,
    messageFa: syncStatus === "ok" ? "اقدام workflow ثبت شد." : "اقدام workflow ثبت شد؛ همگام‌سازی ERPNext نیاز به بررسی دارد.",
    letterName,
    currentStep: nextWorkflow.currentStep.labelFa,
    currentOwner: nextWorkflow.instance.currentOwnerUser ?? nextWorkflow.instance.currentOwnerRole ?? nextWorkflow.instance.currentOwnerDepartment,
    availableActions: refreshedActions,
    syncStatus,
  };
}

export async function uploadLetterAttachmentAction(
  _state: LetterAttachmentActionState,
  formData: FormData,
): Promise<LetterAttachmentActionState> {
  const letterName = readString(formData, "letterName");
  const file = readUploadFile(formData.get("file"));
  const session = await readAuthSession();

  if (!session?.sid) {
    return { status: "error", messageFa: "برای بارگذاری پیوست باید وارد سامانه شوید." };
  }
  if (!letterName || !file || file.size === 0) {
    return { status: "error", messageFa: "انتخاب فایل پیوست الزامی است." };
  }

  try {
    await uploadLetterAttachment({ letterName, file, sessionId: session.sid });
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }

  revalidateCorrespondence(letterName);
  return { status: "success", messageFa: "پیوست نامه بارگذاری شد." };
}

async function resolveActor() {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }
  return {
    email: user.email,
    fullName: user.fullNameFa,
    roles: user.roles,
    department: user.department ?? null,
  };
}

async function loadLetter(letterName: string) {
  const raw = await getLetterDetail(letterName);
  return correspondenceLetterSchema.parse(raw);
}

function readActionDetails(formData: FormData) {
  const details: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("field:")) {
      details[key.slice("field:".length)] = value.toString().trim();
    }
  }
  return details;
}

function readUploadFile(value: FormDataEntryValue | null): File | null {
  return typeof File !== "undefined" && value instanceof File ? value : null;
}

function readString(formData: FormData, key: string) {
  return formData.get(key)?.toString().trim() ?? "";
}

function revalidateCorrespondence(letterName: string) {
  revalidatePath("/correspondence");
  revalidatePath(`/correspondence/${letterName}`);
  revalidatePath(`/correspondence/${letterName}/print`);
}
