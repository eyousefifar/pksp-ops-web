import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { WorkflowAvailableAction } from "@/domains/correspondence/workflow/model";
import { LetterWorkflowActionPanel } from "@/domains/correspondence/workflow/components/letter-workflow-action-panel";

vi.mock("@/domains/correspondence/workflow/usecases/runtime-actions", () => ({
  performLetterWorkflowAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: vi.fn(),
  }),
}));

const action: WorkflowAvailableAction = {
  transitionId: "tr-finance",
  actionCode: "approve_finance",
  labelFa: "تایید مالی",
  toStepId: "step-final",
  toStepLabelFa: "تایید نهایی",
  requiresReason: true,
  requiresSignature: true,
  assignmentMode: "selected_user",
  inputFields: [
    {
      id: "field-finance",
      transitionId: "tr-finance",
      fieldName: "finance_details",
      labelFa: "جزئیات مالی",
      fieldType: "textarea",
      required: true,
      options: [],
      sortOrder: 1,
    },
  ],
};

describe("LetterWorkflowActionPanel", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders an inactive state when no action is available", () => {
    render(<LetterWorkflowActionPanel letterName="CORR-0001" actions={[]} />);

    expect(screen.getByText("در این مرحله اقدامی برای شما فعال نیست.")).toBeInTheDocument();
  });

  it("renders assignment, dynamic required fields, reason, and signature controls", () => {
    render(<LetterWorkflowActionPanel letterName="CORR-0001" actions={[action]} />);

    expect(screen.getAllByText("تایید مالی")).toHaveLength(2);
    expect(screen.getByLabelText("کاربر مقصد")).toBeInTheDocument();
    expect(screen.getByLabelText("جزئیات مالی")).toBeInTheDocument();
    expect(screen.getByLabelText("دلیل")).toBeInTheDocument();
    expect(screen.getByLabelText("کادر امضای الکترونیکی")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /تایید مالی/ })).toBeInTheDocument();
  });
});
