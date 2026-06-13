import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { projectsCopy } from "../copy";
import { ProjectForm } from "./project-form";
import { ProjectTaskForm } from "./project-task-form";
import { TimesheetForm } from "./timesheet-form";

const mocks = vi.hoisted(() => ({
  router: {
    back: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  },
  createProjectAction: vi.fn(),
  updateProjectAction: vi.fn(),
  createProjectTaskAction: vi.fn(),
  updateProjectTaskAction: vi.fn(),
  createTimesheetAction: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mocks.router,
}));

vi.mock("../usecases/create-project-action", () => ({
  createProjectAction: mocks.createProjectAction,
}));

vi.mock("../usecases/update-project-action", () => ({
  updateProjectAction: mocks.updateProjectAction,
}));

vi.mock("../usecases/create-project-task-action", () => ({
  createProjectTaskAction: mocks.createProjectTaskAction,
}));

vi.mock("../usecases/update-project-task-action", () => ({
  updateProjectTaskAction: mocks.updateProjectTaskAction,
}));

vi.mock("../usecases/create-timesheet-action", () => ({
  createTimesheetAction: mocks.createTimesheetAction,
}));

describe("project module forms", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.router.back.mockReset();
    mocks.router.push.mockReset();
    mocks.router.refresh.mockReset();
    mocks.createProjectAction.mockReset();
    mocks.updateProjectAction.mockReset();
    mocks.createProjectTaskAction.mockReset();
    mocks.updateProjectTaskAction.mockReset();
    mocks.createTimesheetAction.mockReset();
  });

  it("associates Project form labels with their controls", () => {
    render(<ProjectForm linkOptions={{ companies: [{ value: "PKSP" }] }} />);

    expect(screen.getByLabelText(projectsCopy.project.fields.project_name)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.project.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.project.fields.project_type)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.project.fields.estimated_costing)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.project.fields.company)).toHaveAttribute("list", "company-options");
    expect(screen.getByLabelText(projectsCopy.project.fields.priority)).toHaveDisplayValue(
      projectsCopy.project.priorities.Medium,
    );
  });

  it("submits a blank optional Project cost as undefined and default ERPNext priority", async () => {
    const user = userEvent.setup();
    mocks.createProjectAction.mockResolvedValue({ success: true, data: { name: "PROJ-QA-024" } });

    render(<ProjectForm />);

    await user.type(screen.getByLabelText(projectsCopy.project.fields.project_name), "QA Project");
    await user.click(screen.getByRole("button", { name: "ثبت" }));

    await waitFor(() => expect(mocks.createProjectAction).toHaveBeenCalledTimes(1));
    const payload = mocks.createProjectAction.mock.calls[0][0];
    expect(payload.project_name).toBe("QA Project");
    expect(payload.company).toBe("PKSP");
    expect(payload.priority).toBe("Medium");
    expect(payload.estimated_costing).toBeUndefined();
    expect(mocks.router.push).toHaveBeenCalledWith("/projects/PROJ-QA-024");
  });

  it("limits Project priority to the ERPNext Select options", async () => {
    const user = userEvent.setup();
    mocks.createProjectAction.mockResolvedValue({ success: true, data: { name: "PROJ-QA-045" } });

    render(<ProjectForm />);

    const prioritySelect = screen.getByLabelText(projectsCopy.project.fields.priority);
    expect(Array.from(prioritySelect.querySelectorAll("option")).map((option) => option.value)).toEqual([
      "Medium",
      "Low",
      "High",
    ]);

    await user.type(screen.getByLabelText(projectsCopy.project.fields.project_name), "QA Project");
    await user.selectOptions(prioritySelect, "High");
    await user.click(screen.getByRole("button", { name: "ثبت" }));

    await waitFor(() => expect(mocks.createProjectAction).toHaveBeenCalledTimes(1));
    expect(mocks.createProjectAction.mock.calls[0][0].priority).toBe("High");
  });

  it("associates Project Task form labels with their controls", () => {
    render(<ProjectTaskForm linkOptions={{ projects: [{ value: "PROJ-0001" }] }} />);

    expect(screen.getByLabelText(projectsCopy.task.fields.subject)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.task.fields.project)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.task.fields.project)).toHaveAttribute("list", "project-options");
    expect(screen.getByLabelText(projectsCopy.task.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.task.fields.priority)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.task.fields.description)).toBeInTheDocument();
  });

  it("associates Timesheet form labels with their controls", () => {
    render(
      <TimesheetForm
        linkOptions={{
          employees: [{ value: "HR-EMP-00001" }],
          activityTypes: [{ value: "QA Audit Activity" }],
        }}
      />,
    );

    expect(screen.getByLabelText(projectsCopy.timesheet.fields.employee)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.timesheet.fields.employee)).toHaveAttribute("list", "employee-options");
    expect(screen.getByLabelText(projectsCopy.timesheet.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.timesheet.fields.currency)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.timesheet.timeLogs.activity_type)).toHaveAttribute(
      "list",
      "time_logs.0.activity_type-options",
    );
    expect(screen.getByLabelText(projectsCopy.timesheet.timeLogs.from_time)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.timesheet.timeLogs.to_time)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.timesheet.timeLogs.hours)).toBeInTheDocument();
  });

  it("submits Timesheet Detail rows with the header payload", async () => {
    const user = userEvent.setup();
    mocks.createTimesheetAction.mockResolvedValue({ success: true, data: { name: "TS-QA-039" } });

    render(
      <TimesheetForm
        initialData={{ parent_project: "PROJ-0001" }}
        linkOptions={{
          employees: [{ value: "HR-EMP-00001" }],
          activityTypes: [{ value: "QA Audit Activity" }],
        }}
      />,
    );

    await user.type(screen.getByLabelText(projectsCopy.timesheet.fields.employee), "HR-EMP-00001");
    await user.clear(screen.getByLabelText(projectsCopy.timesheet.timeLogs.activity_type));
    await user.type(screen.getByLabelText(projectsCopy.timesheet.timeLogs.activity_type), "QA Audit Activity");
    fireEvent.change(screen.getByLabelText(projectsCopy.timesheet.timeLogs.from_time), {
      target: { value: "2026-06-13T09:00" },
    });
    fireEvent.change(screen.getByLabelText(projectsCopy.timesheet.timeLogs.to_time), {
      target: { value: "2026-06-13T10:00" },
    });
    fireEvent.change(screen.getByLabelText(projectsCopy.timesheet.timeLogs.hours), {
      target: { value: "1" },
    });

    expect(screen.getByLabelText(projectsCopy.timesheet.fields.employee)).toHaveValue("HR-EMP-00001");
    expect(screen.getByLabelText(projectsCopy.timesheet.timeLogs.activity_type)).toHaveValue("QA Audit Activity");
    expect(screen.getByLabelText(projectsCopy.timesheet.timeLogs.from_time)).toHaveValue("2026-06-13T09:00");
    expect(screen.getByLabelText(projectsCopy.timesheet.timeLogs.to_time)).toHaveValue("2026-06-13T10:00");
    expect(screen.getByLabelText(projectsCopy.timesheet.timeLogs.hours)).toHaveValue(1);
    fireEvent.submit(screen.getByRole("button", { name: "ثبت" }).closest("form")!);

    await waitFor(() => expect(mocks.createTimesheetAction).toHaveBeenCalledTimes(1));
    expect(mocks.createTimesheetAction).toHaveBeenCalledWith(
      expect.objectContaining({
        employee: "HR-EMP-00001",
        parent_project: "PROJ-0001",
        time_logs: [
          expect.objectContaining({
            activity_type: "QA Audit Activity",
            from_time: "2026-06-13T09:00",
            to_time: "2026-06-13T10:00",
            hours: 1,
            project: "PROJ-0001",
            is_billable: false,
          }),
        ],
      }),
    );
    expect(mocks.router.push).toHaveBeenCalledWith("/projects/timesheets/TS-QA-039");
  });
});
