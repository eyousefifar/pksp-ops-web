import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListFilterForm } from "./list-filter-form";

describe("ListFilterForm", () => {
  it("renders GET filter controls with submit and clear actions", () => {
    render(
      <ListFilterForm
        action="/tasks"
        ariaLabel="فیلترهای کارها"
        clearHref="/tasks"
        hiddenFields={{ sort: "date_asc" }}
        fields={[
          {
            type: "select",
            name: "status",
            label: "وضعیت",
            defaultValue: "Open",
            options: [
              { value: "", label: "همه" },
              { value: "Open", label: "باز" },
            ],
          },
          {
            type: "text",
            name: "allocated_to",
            label: "محول به",
            defaultValue: "user@example.com",
          },
        ]}
      />,
    );

    expect(screen.getByRole("form", { name: "فیلترهای کارها" })).toHaveAttribute("action", "/tasks");
    expect(screen.getByLabelText("وضعیت")).toHaveValue("Open");
    expect(screen.getByLabelText("محول به")).toHaveValue("user@example.com");
    expect(screen.getByDisplayValue("date_asc")).toHaveAttribute("name", "sort");
    expect(screen.getByRole("button", { name: /اعمال فیلتر/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /پاک کردن/ })).toHaveAttribute("href", "/tasks");
    expect(screen.getByRole("link", { name: /پاک کردن/ })).not.toHaveAttribute("type");
  });
});
