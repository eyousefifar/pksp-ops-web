import { describe, expect, it } from "vitest";
import type { CorrespondenceLetter } from "@/domains/correspondence/model";
import {
  canActOnCurrentAssignment,
  getAvailableWorkflowActions,
  resolveStepAssignment,
  validateRequiredActionFields,
} from "@/domains/correspondence/workflow/engine";
import type {
  LetterWorkflowState,
  WorkflowActor,
  WorkflowAssignment,
  WorkflowAvailableAction,
  WorkflowStep,
  WorkflowTransition,
} from "@/domains/correspondence/workflow/model";

const actor: WorkflowActor = {
  email: "manager@example.com",
  fullName: "Manager",
  roles: ["Projects Manager"],
  department: "Projects",
};

const letter: CorrespondenceLetter = {
  name: "CORR-0001",
  title: "Construction fee request",
  letter_type: "Incoming",
  subject: "Fees",
  body: "Please review",
  sender: "Construction Co",
  recipient: "PKSP",
  status: "Registered",
  priority: "High",
  project: "Phase 1",
  department: "Projects",
  owner: "registrar@example.com",
  modified: "2026-01-01 10:00:00",
};

const registerStep: WorkflowStep = {
  id: "step-register",
  templateId: "tpl",
  code: "register",
  labelFa: "Register",
  orderIndex: 1,
  coarseStatus: "Registered",
  actorType: "role",
  actorValue: "PKSP Correspondence User",
  dueDays: null,
  isTerminal: false,
  requiresSignature: false,
};

const managerStep: WorkflowStep = {
  id: "step-manager",
  templateId: "tpl",
  code: "manager",
  labelFa: "Manager Review",
  orderIndex: 2,
  coarseStatus: "In Review",
  actorType: "role",
  actorValue: "Projects Manager",
  dueDays: 2,
  isTerminal: false,
  requiresSignature: false,
};

const rejectedStep: WorkflowStep = {
  ...managerStep,
  id: "step-rejected",
  code: "rejected",
  labelFa: "Rejected",
  orderIndex: 99,
  coarseStatus: "Rejected",
  isTerminal: true,
};

function assignment(input: Partial<WorkflowAssignment>): WorkflowAssignment {
  return {
    id: "assign",
    instanceId: "instance",
    stepId: "step-register",
    assignedToUser: null,
    assignedToRole: null,
    assignedToDepartment: null,
    status: "open",
    dueAt: null,
    openedAt: "2026-01-01 10:00:00",
    closedAt: null,
    ...input,
  };
}

function transition(input: Partial<WorkflowTransition>): WorkflowTransition {
  return {
    id: "tr-approve",
    templateId: "tpl",
    fromStepId: "step-register",
    toStepId: "step-manager",
    actionCode: "approve",
    labelFa: "Approve",
    requiresReason: false,
    requiresSignature: false,
    assignmentMode: "target_step_actor",
    sortOrder: 1,
    conditions: [],
    inputFields: [],
    ...input,
  };
}

function workflow(input: Partial<LetterWorkflowState> = {}): LetterWorkflowState {
  return {
    definition: {
      template: {
        id: "tpl",
        name: "Incoming review",
        description: "",
        appliesToLetterType: "Incoming",
        version: 1,
        isActive: true,
        stepCount: 3,
        transitionCount: 2,
        updatedAt: "2026-01-01 10:00:00",
      },
      steps: [registerStep, managerStep, rejectedStep],
      transitions: [
        transition({ sortOrder: 2, actionCode: "reject", labelFa: "Reject", toStepId: "step-rejected" }),
        transition({
          sortOrder: 1,
          actionCode: "approve",
          labelFa: "Approve",
          toStepId: "step-manager",
          inputFields: [
            {
              id: "field-note",
              transitionId: "tr-approve",
              fieldName: "manager_note",
              labelFa: "Manager note",
              fieldType: "textarea",
              required: true,
              options: [],
              sortOrder: 1,
            },
          ],
        }),
      ],
    },
    instance: {
      id: "instance",
      letterName: "CORR-0001",
      templateId: "tpl",
      templateVersion: 1,
      currentStepId: "step-register",
      currentOwnerUser: null,
      currentOwnerRole: "Projects Manager",
      currentOwnerDepartment: null,
      coarseStatus: "Registered",
      startedBy: "registrar@example.com",
      startedAt: "2026-01-01 10:00:00",
      updatedAt: "2026-01-01 10:00:00",
      completedAt: null,
    },
    currentStep: registerStep,
    currentAssignment: assignment({ assignedToRole: "Projects Manager" }),
    events: [],
    signatures: [],
    ...input,
  };
}

describe("workflow engine", () => {
  it("matches assignments by user, role, department, or workflow administrator", () => {
    expect(canActOnCurrentAssignment(assignment({ assignedToUser: actor.email }), actor)).toBe(true);
    expect(canActOnCurrentAssignment(assignment({ assignedToRole: "Projects Manager" }), actor)).toBe(true);
    expect(canActOnCurrentAssignment(assignment({ assignedToDepartment: "Projects" }), actor)).toBe(true);
    expect(canActOnCurrentAssignment(null, { ...actor, roles: ["System Manager"] })).toBe(true);
    expect(canActOnCurrentAssignment(assignment({ assignedToDepartment: "Finance" }), actor)).toBe(false);
  });

  it("computes available actions from current step, assignment, conditions, and sort order", () => {
    const available = getAvailableWorkflowActions(
      workflow({
        definition: {
          ...workflow().definition,
          transitions: [
            transition({
              id: "tr-hidden",
              actionCode: "hidden",
              sortOrder: 1,
              conditions: [
                {
                  id: "cond-low",
                  transitionId: "tr-hidden",
                  fieldName: "priority",
                  operator: "equals",
                  valueText: "Low",
                  priority: 1,
                  enabled: true,
                },
              ],
            }),
            transition({ id: "tr-next", actionCode: "next", labelFa: "Next", sortOrder: 2 }),
          ],
        },
      }),
      letter,
      actor,
    );

    expect(available).toHaveLength(1);
    expect(available[0]?.actionCode).toBe("next");
  });

  it("blocks actions when the actor cannot act on the current assignment", () => {
    const available = getAvailableWorkflowActions(workflow({ currentAssignment: assignment({ assignedToRole: "Finance" }) }), letter, actor);

    expect(available).toEqual([]);
  });

  it("resolves target-step assignments including selected users and departments", () => {
    expect(resolveStepAssignment({ ...managerStep, actorType: "selected_user" }, { user: "finance@example.com" })).toEqual({
      user: "finance@example.com",
      role: null,
      department: null,
    });
    expect(resolveStepAssignment({ ...managerStep, actorType: "department", actorValue: "Finance" })).toEqual({
      user: null,
      role: null,
      department: "Finance",
    });
  });

  it("validates dynamic required fields on runtime actions", () => {
    const action: WorkflowAvailableAction = {
      transitionId: "tr",
      actionCode: "approve",
      labelFa: "Approve",
      toStepId: "step-manager",
      toStepLabelFa: "Manager Review",
      requiresReason: false,
      requiresSignature: false,
      assignmentMode: "target_step_actor",
      inputFields: [
        {
          id: "field-finance",
          transitionId: "tr",
          fieldName: "finance_details",
          labelFa: "Finance details",
          fieldType: "textarea",
          required: true,
          options: [],
          sortOrder: 1,
        },
      ],
    };

    expect(validateRequiredActionFields(action, {})).toEqual(["Finance details"]);
    expect(validateRequiredActionFields(action, { finance_details: "Budget approved" })).toEqual([]);
  });
});
