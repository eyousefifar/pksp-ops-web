import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "../model";
import { TaskListItem } from "./task-list-item";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("TaskListItem", () => {
  it("keeps long live-record text inside the mobile card", () => {
    const assignee = "very-long-assignee-name-without-breaks@example-company-domain.example";
    const task: Task = {
      name: "t17520np44",
      description: "پیگیری وظیفه با شرح بسیار طولانی و داده پیوسته برای تست عدم ایجاد اسکرول افقی در موبایل 1234567890",
      status: "Open",
      priority: "High",
      allocated_to: assignee,
      date: "2026-06-30",
      modified: "2026-06-13T09:00:00.000Z",
    };

    render(<TaskListItem task={task} />);

    const card = screen.getByRole("link");
    expect(card).toHaveClass("block", "min-w-0", "max-w-full");
    expect(screen.getByText(/پیگیری وظیفه/)).toHaveClass("max-w-full", "break-words", "sm:truncate");
    expect(screen.getByText(`محول به: ${assignee}`)).toHaveClass("max-w-full", "break-words");
  });
});
