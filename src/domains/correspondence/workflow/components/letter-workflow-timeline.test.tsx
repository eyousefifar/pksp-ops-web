import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LetterWorkflowState } from "@/domains/correspondence/workflow/model";
import { LetterWorkflowTimeline } from "@/domains/correspondence/workflow/components/letter-workflow-timeline";

const workflow: LetterWorkflowState = {
  definition: {
    template: {
      id: "tpl",
      name: "Incoming review",
      description: "",
      appliesToLetterType: "Incoming",
      version: 1,
      isActive: true,
      stepCount: 1,
      transitionCount: 1,
      updatedAt: "2026-01-01T10:00:00.000Z",
    },
    steps: [
      {
        id: "step-finance",
        templateId: "tpl",
        code: "finance",
        labelFa: "بررسی مالی",
        orderIndex: 1,
        coarseStatus: "In Review",
        actorType: "role",
        actorValue: "Accounts User",
        dueDays: 2,
        isTerminal: false,
        requiresSignature: false,
      },
    ],
    transitions: [],
  },
  instance: {
    id: "instance",
    letterName: "CORR-0001",
    templateId: "tpl",
    templateVersion: 1,
    currentStepId: "step-finance",
    currentOwnerUser: null,
    currentOwnerRole: "Accounts User",
    currentOwnerDepartment: null,
    coarseStatus: "In Review",
    startedBy: "registrar@example.com",
    startedAt: "2026-01-01T10:00:00.000Z",
    updatedAt: "2026-01-01T10:00:00.000Z",
    completedAt: null,
  },
  currentStep: {
    id: "step-finance",
    templateId: "tpl",
    code: "finance",
    labelFa: "بررسی مالی",
    orderIndex: 1,
    coarseStatus: "In Review",
    actorType: "role",
    actorValue: "Accounts User",
    dueDays: 2,
    isTerminal: false,
    requiresSignature: false,
  },
  currentAssignment: null,
  events: [
    {
      id: "event-1",
      instanceId: "instance",
      letterName: "CORR-0001",
      eventType: "transition",
      actionCode: "approve_finance",
      fromStepId: "step-manager",
      toStepId: "step-finance",
      actorUser: "finance@example.com",
      actorName: "Finance User",
      actorRoles: ["Accounts User"],
      reason: "Approved for payment",
      details: { finance_details: "Budget line confirmed" },
      createdAt: "2026-01-01T10:00:00.000Z",
    },
  ],
  signatures: [],
};

describe("LetterWorkflowTimeline", () => {
  it("renders workflow event history with actor, step, reason, and details", () => {
    render(<LetterWorkflowTimeline workflow={workflow} />);

    expect(screen.getByText(/تایید مالی: بررسی مالی/)).toBeInTheDocument();
    expect(screen.getByText(/Finance User/)).toBeInTheDocument();
    expect(screen.getByText(/Approved for payment/)).toBeInTheDocument();
    expect(screen.getByText(/finance_details: Budget line confirmed/)).toBeInTheDocument();
  });
});
