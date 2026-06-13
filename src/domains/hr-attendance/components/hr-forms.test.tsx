import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AttendanceForm } from "@/domains/hr-attendance/components/attendance-form";
import { attendanceCopy } from "@/domains/hr-attendance/copy";
import { ExpenseForm } from "@/domains/hr-expense/components/expense-form";
import { expenseCopy } from "@/domains/hr-expense/copy";

const mocks = vi.hoisted(() => ({
  router: {
    back: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  },
  createAttendanceAction: vi.fn(),
  updateAttendanceAction: vi.fn(),
  createExpenseAction: vi.fn(),
  updateExpenseAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mocks.router,
}));

vi.mock("@/domains/hr-attendance/usecases/create-attendance-action", () => ({
  createAttendanceAction: mocks.createAttendanceAction,
}));

vi.mock("@/domains/hr-attendance/usecases/update-attendance-action", () => ({
  updateAttendanceAction: mocks.updateAttendanceAction,
}));

vi.mock("@/domains/hr-expense/usecases/create-expense-action", () => ({
  createExpenseAction: mocks.createExpenseAction,
}));

vi.mock("@/domains/hr-expense/usecases/update-expense-action", () => ({
  updateExpenseAction: mocks.updateExpenseAction,
}));

const employeeSuggestion = {
  name: "HR-EMP-00001",
  employeeName: "QA Audit Employee",
};

describe("HR attendance and expense forms", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.router.back.mockReset();
    mocks.router.push.mockReset();
    mocks.router.refresh.mockReset();
    mocks.createAttendanceAction.mockReset();
    mocks.updateAttendanceAction.mockReset();
    mocks.createExpenseAction.mockReset();
    mocks.updateExpenseAction.mockReset();
  });

  it("associates Attendance labels with their controls", () => {
    render(<AttendanceForm employeeSuggestion={employeeSuggestion} />);

    expect(screen.getByLabelText(attendanceCopy.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(attendanceCopy.fields.working_hours)).toBeInTheDocument();
  });

  it("submits blank optional Attendance hours as undefined", async () => {
    const user = userEvent.setup();
    mocks.createAttendanceAction.mockResolvedValue({ success: true, data: { name: "PKSP-ATT-QA-025" } });

    render(<AttendanceForm employeeSuggestion={employeeSuggestion} />);

    await user.type(screen.getByLabelText(attendanceCopy.fields.attendance_date), "2026-06-11");
    await user.click(screen.getByRole("button", { name: "ثبت" }));

    await waitFor(() => expect(mocks.createAttendanceAction).toHaveBeenCalledTimes(1));
    const payload = mocks.createAttendanceAction.mock.calls[0][0];
    expect(payload.employee).toBe("HR-EMP-00001");
    expect(payload.attendance_date).toBe("2026-06-11");
    expect(payload.working_hours).toBeUndefined();
    expect(mocks.router.push).toHaveBeenCalledWith("/hr/attendance/PKSP-ATT-QA-025");
  });

  it("associates Expense labels with their controls", () => {
    render(
      <ExpenseForm
        employeeSuggestion={employeeSuggestion}
        linkOptions={{ currencies: [{ value: "IRR" }], projects: [{ value: "PROJ-0001" }] }}
      />,
    );

    expect(screen.getByLabelText(expenseCopy.fields.expense_type)).toBeInTheDocument();
    expect(screen.getByLabelText(expenseCopy.fields.amount)).toBeInTheDocument();
    expect(screen.getByLabelText(expenseCopy.fields.currency)).toBeInTheDocument();
    expect(screen.getByLabelText(expenseCopy.fields.currency)).toHaveAttribute("list", "currency-options");
    expect(screen.getByLabelText(expenseCopy.fields.project)).toHaveAttribute("list", "project-options");
    expect(screen.getByLabelText(expenseCopy.fields.description)).toBeInTheDocument();
  });
});
