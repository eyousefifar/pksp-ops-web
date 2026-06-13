import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListSortControl } from "./list-sort-control";

describe("ListSortControl", () => {
  it("preserves active filters and submits a whitelisted sort key", () => {
    render(
      <ListSortControl
        action="/crm/leads"
        ariaLabel="مرتب‌سازی سرنخ‌ها"
        value="lead_name_asc"
        query={{ status: "Open", search: "QA", source: "" }}
        options={[
          { value: "modified_desc", label: "آخرین تغییر" },
          { value: "lead_name_asc", label: "نام سرنخ" },
        ]}
      />,
    );

    expect(screen.getByRole("form", { name: "مرتب‌سازی سرنخ‌ها" })).toHaveAttribute("action", "/crm/leads");
    expect(screen.getByLabelText("مرتب‌سازی")).toHaveValue("lead_name_asc");
    expect(screen.getByDisplayValue("Open")).toHaveAttribute("name", "status");
    expect(screen.getByDisplayValue("QA")).toHaveAttribute("name", "search");
    expect(screen.queryByDisplayValue("")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /مرتب‌سازی/ })).toBeInTheDocument();
  });
});
