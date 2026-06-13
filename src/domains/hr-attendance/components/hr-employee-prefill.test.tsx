import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AttendanceForm } from "@/domains/hr-attendance/components/attendance-form";
import { attendanceCopy } from "@/domains/hr-attendance/copy";
import { ExpenseForm } from "@/domains/hr-expense/components/expense-form";
import { expenseCopy } from "@/domains/hr-expense/copy";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("@/domains/hr-attendance/usecases/create-attendance-action", () => ({
  createAttendanceAction: vi.fn(),
}));

vi.mock("@/domains/hr-attendance/usecases/update-attendance-action", () => ({
  updateAttendanceAction: vi.fn(),
}));

vi.mock("@/domains/hr-expense/usecases/create-expense-action", () => ({
  createExpenseAction: vi.fn(),
}));

vi.mock("@/domains/hr-expense/usecases/update-expense-action", () => ({
  updateExpenseAction: vi.fn(),
}));

const employeeSuggestion = {
  name: "HR-EMP-00001",
  employeeName: "QA Audit Employee",
};

describe("HR Employee field prefill", () => {
  afterEach(() => {
    cleanup();
  });

  it("prefills attendance employee and exposes it through a native suggestion", () => {
    render(<AttendanceForm employeeSuggestion={employeeSuggestion} />);

    const employeeInput = screen.getByLabelText(attendanceCopy.fields.employee);
    expect(employeeInput).toHaveValue("HR-EMP-00001");
    expect(employeeInput).toHaveAttribute("list", "attendance-employee-options");
    expect(employeeInput).toHaveAccessibleDescription("کارمند ERPNext شما: HR-EMP-00001 - QA Audit Employee");
  });

  it("prefills expense employee and exposes it through a native suggestion", () => {
    render(<ExpenseForm employeeSuggestion={employeeSuggestion} />);

    const employeeInput = screen.getByLabelText(expenseCopy.fields.employee);
    expect(employeeInput).toHaveValue("HR-EMP-00001");
    expect(employeeInput).toHaveAttribute("list", "expense-employee-options");
    expect(employeeInput).toHaveAccessibleDescription("کارمند ERPNext شما: HR-EMP-00001 - QA Audit Employee");
  });
});

