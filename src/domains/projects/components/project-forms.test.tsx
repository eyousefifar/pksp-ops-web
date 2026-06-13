import { cleanup, render, screen, waitFor } from "@testing-library/react";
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
    render(<ProjectForm />);

    expect(screen.getByLabelText(projectsCopy.project.fields.project_name)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.project.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.project.fields.project_type)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.project.fields.estimated_costing)).toBeInTheDocument();
  });

  it("submits a blank optional Project cost as undefined", async () => {
    const user = userEvent.setup();
    mocks.createProjectAction.mockResolvedValue({ success: true, data: { name: "PROJ-QA-024" } });

    render(<ProjectForm />);

    await user.type(screen.getByLabelText(projectsCopy.project.fields.project_name), "QA Project");
    await user.click(screen.getByRole("button", { name: "ثبت" }));

    await waitFor(() => expect(mocks.createProjectAction).toHaveBeenCalledTimes(1));
    const payload = mocks.createProjectAction.mock.calls[0][0];
    expect(payload.project_name).toBe("QA Project");
    expect(payload.company).toBe("PKSP");
    expect(payload.estimated_costing).toBeUndefined();
    expect(mocks.router.push).toHaveBeenCalledWith("/projects/PROJ-QA-024");
  });

  it("associates Project Task form labels with their controls", () => {
    render(<ProjectTaskForm />);

    expect(screen.getByLabelText(projectsCopy.task.fields.subject)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.task.fields.project)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.task.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.task.fields.priority)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.task.fields.description)).toBeInTheDocument();
  });

  it("associates Timesheet form labels with their controls", () => {
    render(<TimesheetForm />);

    expect(screen.getByLabelText(projectsCopy.timesheet.fields.employee)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.timesheet.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(projectsCopy.timesheet.fields.currency)).toBeInTheDocument();
  });
});
