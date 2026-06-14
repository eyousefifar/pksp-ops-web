import { z } from "zod";
import type { CorrespondenceLetter } from "@/domains/correspondence/model";

export const workflowActorTypeSchema = z.enum(["none", "user", "role", "selected_user", "selected_role", "department"]);
export const workflowAssignmentModeSchema = z.enum(["none", "target_step_actor", "selected_user", "selected_role"]);
export const workflowConditionOperatorSchema = z.enum([
  "equals",
  "not_equals",
  "contains",
  "is_empty",
  "is_not_empty",
  "in",
]);
export const workflowInputFieldTypeSchema = z.enum(["text", "textarea", "date", "user", "number"]);

export const workflowCoarseStatusSchema = z.enum([
  "Draft",
  "Registered",
  "In Review",
  "Returned",
  "Approved",
  "Sent",
  "Archived",
  "Rejected",
  "Cancelled",
]);

export type WorkflowActorType = z.infer<typeof workflowActorTypeSchema>;
export type WorkflowAssignmentMode = z.infer<typeof workflowAssignmentModeSchema>;
export type WorkflowConditionOperator = z.infer<typeof workflowConditionOperatorSchema>;
export type WorkflowInputFieldType = z.infer<typeof workflowInputFieldTypeSchema>;
export type WorkflowCoarseStatus = z.infer<typeof workflowCoarseStatusSchema>;

export type WorkflowTemplateSummary = {
  id: string;
  name: string;
  description: string;
  appliesToLetterType: CorrespondenceLetter["letter_type"];
  version: number;
  isActive: boolean;
  stepCount: number;
  transitionCount: number;
  updatedAt: string;
};

export type WorkflowStep = {
  id: string;
  templateId: string;
  code: string;
  labelFa: string;
  orderIndex: number;
  coarseStatus: WorkflowCoarseStatus;
  actorType: WorkflowActorType;
  actorValue: string | null;
  dueDays: number | null;
  isTerminal: boolean;
  requiresSignature: boolean;
};

export type WorkflowCondition = {
  id: string;
  transitionId: string;
  fieldName: string;
  operator: WorkflowConditionOperator;
  valueText: string;
  priority: number;
  enabled: boolean;
};

export type WorkflowInputField = {
  id: string;
  transitionId: string;
  fieldName: string;
  labelFa: string;
  fieldType: WorkflowInputFieldType;
  required: boolean;
  options: string[];
  sortOrder: number;
};

export type WorkflowTransition = {
  id: string;
  templateId: string;
  fromStepId: string;
  toStepId: string;
  actionCode: string;
  labelFa: string;
  requiresReason: boolean;
  requiresSignature: boolean;
  assignmentMode: WorkflowAssignmentMode;
  sortOrder: number;
  conditions: WorkflowCondition[];
  inputFields: WorkflowInputField[];
};

export type WorkflowDefinition = {
  template: WorkflowTemplateSummary;
  steps: WorkflowStep[];
  transitions: WorkflowTransition[];
};

export type WorkflowInstance = {
  id: string;
  letterName: string;
  templateId: string;
  templateVersion: number;
  currentStepId: string;
  currentOwnerUser: string | null;
  currentOwnerRole: string | null;
  currentOwnerDepartment: string | null;
  coarseStatus: WorkflowCoarseStatus;
  startedBy: string;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
};

export type WorkflowAssignment = {
  id: string;
  instanceId: string;
  stepId: string;
  assignedToUser: string | null;
  assignedToRole: string | null;
  assignedToDepartment: string | null;
  status: "open" | "closed";
  dueAt: string | null;
  openedAt: string;
  closedAt: string | null;
};

export type WorkflowEvent = {
  id: string;
  instanceId: string;
  letterName: string;
  eventType: "started" | "transition" | "assignment" | "signature" | "attachment";
  actionCode: string | null;
  fromStepId: string | null;
  toStepId: string | null;
  actorUser: string;
  actorName: string;
  actorRoles: string[];
  reason: string | null;
  details: Record<string, string>;
  createdAt: string;
};

export type WorkflowSignature = {
  id: string;
  instanceId: string;
  eventId: string;
  letterName: string;
  actorUser: string;
  actorName: string;
  signatureDataUrl: string;
  signatureSha256: string;
  sizeBytes: number;
  reason: string | null;
  signedAt: string;
};

export type LetterheadTemplate = {
  id: string;
  name: string;
  titleFa: string;
  headerHtml: string;
  footerHtml: string;
  isDefault: boolean;
  active: boolean;
  updatedAt: string;
};

export type LetterWorkflowState = {
  definition: WorkflowDefinition;
  instance: WorkflowInstance;
  currentStep: WorkflowStep;
  currentAssignment: WorkflowAssignment | null;
  events: WorkflowEvent[];
  signatures: WorkflowSignature[];
};

export type WorkflowActor = {
  email: string;
  fullName: string;
  roles: string[];
  department?: string | null;
};

export type WorkflowAvailableAction = {
  transitionId: string;
  actionCode: string;
  labelFa: string;
  toStepId: string;
  toStepLabelFa: string;
  requiresReason: boolean;
  requiresSignature: boolean;
  assignmentMode: WorkflowAssignmentMode;
  inputFields: WorkflowInputField[];
};

export type WorkflowActionResult =
  | {
      success: true;
      messageFa: string;
      letterName: string;
      currentStep: string;
      currentOwner: string | null;
      availableActions: WorkflowAvailableAction[];
      syncStatus: "ok" | "workflow_only" | "erpnext_failed" | "todo_failed";
    }
  | {
      success: false;
      messageFa: string;
      letterName?: string;
      currentStep?: string;
      currentOwner?: string | null;
      availableActions?: WorkflowAvailableAction[];
      syncStatus?: "workflow_only" | "erpnext_failed" | "todo_failed";
    };

export const signatureDataUrlSchema = z
  .string()
  .regex(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/, "امضای تصویری باید PNG معتبر باشد.");

export const workflowTemplateInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "نام قالب الزامی است."),
  description: z.string().trim().optional().default(""),
  appliesToLetterType: z.enum(["Incoming", "Outgoing", "Internal"]).default("Incoming"),
  version: z.coerce.number().int().positive().default(1),
  isActive: z.coerce.boolean().default(false),
});

export const workflowStepInputSchema = z.object({
  id: z.string().optional(),
  templateId: z.string().min(1),
  code: z.string().trim().min(2),
  labelFa: z.string().trim().min(1),
  orderIndex: z.coerce.number().int().default(0),
  coarseStatus: workflowCoarseStatusSchema.default("In Review"),
  actorType: workflowActorTypeSchema.default("role"),
  actorValue: z.string().trim().optional().default(""),
  dueDays: z.coerce.number().int().positive().optional().or(z.literal("").transform(() => undefined)),
  isTerminal: z.coerce.boolean().default(false),
  requiresSignature: z.coerce.boolean().default(false),
});

export const workflowTransitionInputSchema = z.object({
  id: z.string().optional(),
  templateId: z.string().min(1),
  fromStepId: z.string().min(1),
  toStepId: z.string().min(1),
  actionCode: z.string().trim().min(2),
  labelFa: z.string().trim().min(1),
  requiresReason: z.coerce.boolean().default(false),
  requiresSignature: z.coerce.boolean().default(false),
  assignmentMode: workflowAssignmentModeSchema.default("target_step_actor"),
  sortOrder: z.coerce.number().int().default(0),
});

export const workflowConditionInputSchema = z.object({
  id: z.string().optional(),
  transitionId: z.string().min(1),
  fieldName: z.string().trim().min(1),
  operator: workflowConditionOperatorSchema,
  valueText: z.string().trim().optional().default(""),
  priority: z.coerce.number().int().default(0),
  enabled: z.coerce.boolean().default(true),
});

export const workflowInputFieldInputSchema = z.object({
  id: z.string().optional(),
  transitionId: z.string().min(1),
  fieldName: z.string().trim().min(1),
  labelFa: z.string().trim().min(1),
  fieldType: workflowInputFieldTypeSchema.default("textarea"),
  required: z.coerce.boolean().default(false),
  optionsText: z.string().trim().optional().default(""),
  sortOrder: z.coerce.number().int().default(0),
});

export const letterheadInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2),
  titleFa: z.string().trim().min(1),
  headerHtml: z.string().trim().min(1),
  footerHtml: z.string().trim().optional().default(""),
  isDefault: z.coerce.boolean().default(false),
  active: z.coerce.boolean().default(true),
});
