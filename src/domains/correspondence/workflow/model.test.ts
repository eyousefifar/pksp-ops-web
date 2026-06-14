import { describe, expect, it } from "vitest";
import { workflowCoarseStatusValues, coarseStatusForStep } from "@/domains/correspondence/workflow/status";
import { workflowStepInputSchema, workflowTemplateInputSchema, type WorkflowStep } from "@/domains/correspondence/workflow/model";

describe("correspondence workflow model", () => {
  it("validates a configurable workflow template without ERPNext schema changes", () => {
    const parsed = workflowTemplateInputSchema.parse({
      name: "Incoming external review",
      description: "Corporate incoming letters",
      appliesToLetterType: "Incoming",
      version: "2",
      isActive: "true",
    });

    expect(parsed).toMatchObject({
      name: "Incoming external review",
      appliesToLetterType: "Incoming",
      version: 2,
      isActive: true,
    });
  });

  it("rejects invalid coarse ERPNext mirror statuses on steps", () => {
    expect(() =>
      workflowStepInputSchema.parse({
        templateId: "tpl",
        code: "review",
        labelFa: "Review",
        coarseStatus: "Waiting",
      }),
    ).toThrow();
  });

  it("keeps the ERPNext mirror status set intentionally coarse", () => {
    expect(workflowCoarseStatusValues).toEqual([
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
  });

  it("maps a precise workflow step to its coarse ERPNext status", () => {
    const step: WorkflowStep = {
      id: "step-finance",
      templateId: "tpl",
      code: "finance",
      labelFa: "Finance Review",
      orderIndex: 2,
      coarseStatus: "In Review",
      actorType: "role",
      actorValue: "Accounts User",
      dueDays: 2,
      isTerminal: false,
      requiresSignature: false,
    };

    expect(coarseStatusForStep(step)).toBe("In Review");
  });
});
