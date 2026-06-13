import { cleanup, render, screen } from "@testing-library/react";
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
    render(<TaskForm />);

    expect(screen.getByLabelText(taskCopy.fields.description)).toBeInTheDocument();
    expect(screen.getByLabelText(taskCopy.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(taskCopy.fields.priority)).toBeInTheDocument();
    expect(screen.getByLabelText(taskCopy.fields.reference_name)).toBeInTheDocument();
  });
});
