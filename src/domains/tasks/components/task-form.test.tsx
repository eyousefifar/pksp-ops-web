import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { taskCopy } from "../copy";
import { TaskForm } from "./task-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("../usecases/create-task-action", () => ({
  createTaskAction: vi.fn(),
}));

vi.mock("../usecases/update-task-action", () => ({
  updateTaskAction: vi.fn(),
}));

describe("TaskForm", () => {
  afterEach(() => {
    cleanup();
  });

  it("associates task labels, including reference name, with their controls", () => {
    render(<TaskForm linkOptions={{ users: [{ value: "pksp.e2e@example.com" }] }} />);

    expect(screen.getByLabelText(taskCopy.fields.description)).toBeInTheDocument();
    expect(screen.getByLabelText(taskCopy.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(taskCopy.fields.priority)).toBeInTheDocument();
    expect(screen.getByLabelText(taskCopy.fields.allocated_to)).toHaveAttribute("list", "allocated_to-options");
    expect(screen.getByLabelText(taskCopy.fields.reference)).toHaveAttribute("list", "reference_type-options");
    expect(screen.getByLabelText(taskCopy.fields.reference_name)).toBeInTheDocument();
  });

  it("switches reference-name suggestions from the selected ERPNext reference doctype", () => {
    render(
      <TaskForm
        linkOptions={{
          users: [{ value: "pksp.e2e@example.com" }],
          referenceNames: {
            Project: [{ value: "PROJ-0001", label: "PROJ-0001 - QA Project" }],
            Lead: [{ value: "CRM-LEAD-0001", label: "CRM-LEAD-0001 - QA Lead" }],
          },
        }}
      />,
    );

    const referenceType = screen.getByLabelText(taskCopy.fields.reference);
    const referenceName = screen.getByLabelText(taskCopy.fields.reference_name);

    expect(referenceName).not.toHaveAttribute("list");

    fireEvent.change(referenceType, { target: { value: "Project" } });
    expect(referenceName).toHaveAttribute("list", "reference_name-options");
    expect(screen.getByText("PROJ-0001 - QA Project")).toBeInTheDocument();

    fireEvent.change(referenceType, { target: { value: "Lead" } });
    expect(screen.queryByText("PROJ-0001 - QA Project")).not.toBeInTheDocument();
    expect(screen.getByText("CRM-LEAD-0001 - QA Lead")).toBeInTheDocument();
  });
});
