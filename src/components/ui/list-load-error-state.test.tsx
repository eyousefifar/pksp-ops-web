import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FrappeRequestError } from "@/lib/frappe/errors";
import { ListLoadErrorState } from "./list-load-error-state";

describe("ListLoadErrorState", () => {
  it("keeps list chrome and shows safe ERPNext permission context", () => {
    render(
      <ListLoadErrorState
        error={
          new FrappeRequestError({
            status: 403,
            message: "Insufficient Permission",
            userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
          })
        }
        title="پروژه‌ها"
        entityLabel="پروژه‌ها"
        sourceLabel="Project"
        retryHref="/projects"
        createHref="/projects/new"
        createLabel="ایجاد پروژه"
      />,
    );

    expect(screen.getByRole("heading", { name: "پروژه‌ها" })).toBeInTheDocument();
    expect(screen.getByText("دسترسی به فهرست پروژه‌ها کافی نیست.")).toBeInTheDocument();
    expect(screen.getByText(/شما به این عملیات در ERPNext دسترسی ندارید/)).toBeInTheDocument();
    expect(screen.getByText(/منبع ERPNext: Project/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /تلاش دوباره/ })).toHaveAttribute("href", "/projects");
    expect(screen.getByRole("link", { name: /ایجاد پروژه/ })).toHaveAttribute("href", "/projects/new");
  });
});
