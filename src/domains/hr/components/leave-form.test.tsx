import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hrCopy } from "../copy";
import { LeaveForm } from "./leave-form";

const mocks = vi.hoisted(() => ({
  router: {
    back: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  },
  createLeaveAction: vi.fn(),
  updateLeaveAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mocks.router,
}));

vi.mock("../usecases/create-leave-action", () => ({
  createLeaveAction: mocks.createLeaveAction,
}));

vi.mock("../usecases/update-leave-action", () => ({
  updateLeaveAction: mocks.updateLeaveAction,
}));

describe("LeaveForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.router.back.mockReset();
    mocks.router.push.mockReset();
    mocks.router.refresh.mockReset();
    mocks.createLeaveAction.mockReset();
    mocks.updateLeaveAction.mockReset();
  });

  it("associates leave labels with their controls", () => {
    render(<LeaveForm />);

    expect(screen.getByLabelText(hrCopy.leave.fields.leave_type)).toBeInTheDocument();
    expect(screen.getByLabelText(hrCopy.leave.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(hrCopy.leave.fields.half_day)).toBeInTheDocument();
    expect(screen.getByLabelText(hrCopy.leave.fields.reason)).toBeInTheDocument();
  });

  it("submits blank optional leave-day counts as undefined", async () => {
    const user = userEvent.setup();
    mocks.createLeaveAction.mockResolvedValue({ success: true, data: { name: "LEAVE-QA-027" } });

    render(<LeaveForm />);

    await user.type(screen.getByLabelText(hrCopy.leave.fields.employee), "HR-EMP-00001");
    await user.type(screen.getByLabelText(hrCopy.leave.fields.from_date), "2026-07-01");
    await user.type(screen.getByLabelText(hrCopy.leave.fields.to_date), "2026-07-02");
    await user.click(screen.getByRole("button", { name: "ثبت" }));

    await waitFor(() => expect(mocks.createLeaveAction).toHaveBeenCalledTimes(1));
    const payload = mocks.createLeaveAction.mock.calls[0][0];
    expect(payload.total_leave_days).toBeUndefined();
    expect(mocks.router.push).toHaveBeenCalledWith("/hr/leave/LEAVE-QA-027");
  });
});
