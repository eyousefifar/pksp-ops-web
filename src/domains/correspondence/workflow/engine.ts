import type { CorrespondenceLetter } from "@/domains/correspondence/model";
import { evaluateWorkflowConditions } from "@/domains/correspondence/workflow/rule-engine";
import type {
  LetterWorkflowState,
  WorkflowActor,
  WorkflowAssignment,
  WorkflowAvailableAction,
  WorkflowStep,
  WorkflowTransition,
} from "@/domains/correspondence/workflow/model";

export function getAvailableWorkflowActions(
  workflow: LetterWorkflowState,
  letter: CorrespondenceLetter,
  actor: WorkflowActor,
): WorkflowAvailableAction[] {
  if (!canActOnCurrentAssignment(workflow.currentAssignment, actor)) {
    return [];
  }

  return workflow.definition.transitions
    .filter((transition) => transition.fromStepId === workflow.instance.currentStepId)
    .filter((transition) => evaluateWorkflowConditions(transition.conditions, letter))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((transition) => mapAvailableAction(transition, workflow.definition.steps));
}

export function canActOnCurrentAssignment(assignment: WorkflowAssignment | null, actor: WorkflowActor) {
  if (actor.roles.includes("System Manager") || actor.roles.includes("PKSP Correspondence Manager")) {
    return true;
  }

  if (!assignment || assignment.status !== "open") {
    return false;
  }

  if (assignment.assignedToUser && assignment.assignedToUser === actor.email) {
    return true;
  }

  if (assignment.assignedToRole && actor.roles.includes(assignment.assignedToRole)) {
    return true;
  }

  if (assignment.assignedToDepartment && actor.department && assignment.assignedToDepartment === actor.department) {
    return true;
  }

  return false;
}

export function resolveStepAssignment(step: WorkflowStep, selected: { user?: string; role?: string } = {}) {
  if (step.actorType === "selected_user") {
    return {
      user: selected.user?.trim() || null,
      role: null,
      department: null,
    };
  }

  if (step.actorType === "selected_role") {
    return {
      user: null,
      role: selected.role?.trim() || null,
      department: null,
    };
  }

  if (step.actorType === "user") {
    return { user: step.actorValue, role: null, department: null };
  }

  if (step.actorType === "role") {
    return { user: null, role: step.actorValue, department: null };
  }

  if (step.actorType === "department") {
    return { user: null, role: null, department: step.actorValue };
  }

  return { user: null, role: null, department: null };
}

export function validateRequiredActionFields(action: WorkflowAvailableAction, values: Record<string, string>) {
  const missing = action.inputFields.filter((field) => field.required && !values[field.fieldName]?.trim());
  return missing.map((field) => field.labelFa);
}

function mapAvailableAction(transition: WorkflowTransition, steps: WorkflowStep[]): WorkflowAvailableAction {
  const toStep = steps.find((step) => step.id === transition.toStepId);
  return {
    transitionId: transition.id,
    actionCode: transition.actionCode,
    labelFa: transition.labelFa,
    toStepId: transition.toStepId,
    toStepLabelFa: toStep?.labelFa ?? transition.toStepId,
    requiresReason: transition.requiresReason,
    requiresSignature: transition.requiresSignature,
    assignmentMode: transition.assignmentMode,
    inputFields: transition.inputFields,
  };
}
