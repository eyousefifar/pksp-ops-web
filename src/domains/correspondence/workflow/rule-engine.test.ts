import { describe, expect, it } from "vitest";
import type { CorrespondenceLetter } from "@/domains/correspondence/model";
import type { WorkflowCondition } from "@/domains/correspondence/workflow/model";
import { evaluateWorkflowCondition, evaluateWorkflowConditions, getLetterFieldValue } from "@/domains/correspondence/workflow/rule-engine";

const letter: CorrespondenceLetter = {
  name: "CORR-0001",
  title: "Construction fee request",
  letter_type: "Incoming",
  subject: "Fees for phase one",
  body: "Please review",
  sender: "Construction Co",
  recipient: "PKSP",
  status: "Registered",
  priority: "High",
  project: "Phase 1",
  department: "Finance",
  owner: "registrar@example.com",
  modified: "2026-01-01 10:00:00",
};

function condition(input: Partial<WorkflowCondition>): WorkflowCondition {
  return {
    id: "cond",
    transitionId: "tr",
    fieldName: "priority",
    operator: "equals",
    valueText: "High",
    priority: 1,
    enabled: true,
    ...input,
  };
}

describe("workflow rule engine", () => {
  it("evaluates field/operator/value conditions without arbitrary code", () => {
    expect(evaluateWorkflowCondition(condition({ operator: "equals", valueText: "High" }), letter)).toBe(true);
    expect(evaluateWorkflowCondition(condition({ operator: "not_equals", valueText: "Low" }), letter)).toBe(true);
    expect(evaluateWorkflowCondition(condition({ fieldName: "subject", operator: "contains", valueText: "PHASE" }), letter)).toBe(true);
    expect(evaluateWorkflowCondition(condition({ fieldName: "sender", operator: "in", valueText: "Vendor, Construction Co" }), letter)).toBe(true);
  });

  it("supports empty checks and ignores disabled conditions", () => {
    expect(evaluateWorkflowCondition(condition({ fieldName: "project", operator: "is_not_empty", valueText: "" }), letter)).toBe(true);
    expect(evaluateWorkflowCondition(condition({ fieldName: "missing", operator: "is_empty", valueText: "" }), letter)).toBe(true);
    expect(
      evaluateWorkflowConditions(
        [
          condition({ enabled: false, operator: "equals", valueText: "Low" }),
          condition({ fieldName: "department", operator: "equals", valueText: "Finance" }),
        ],
        letter,
      ),
    ).toBe(true);
  });

  it("does not expose unsupported letter fields to rules", () => {
    expect(getLetterFieldValue(letter, "password")).toBe("");
  });
});
