import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LinkFieldInput } from "./link-field-input";

describe("LinkFieldInput", () => {
  it("renders a native datalist-backed ERPNext link input", () => {
    render(
      <LinkFieldInput
        name="territory"
        label="منطقه"
        options={[
          { value: "Iran", label: "Iran" },
          { value: "All Territories", label: "All Territories" },
        ]}
      />,
    );

    const input = screen.getByLabelText("منطقه");
    expect(input).toHaveAttribute("list", "territory-options");
    expect(input).toHaveAttribute("aria-autocomplete", "list");
    expect(screen.getByText("Iran")).toBeInTheDocument();
    expect(screen.getByText("All Territories")).toBeInTheDocument();
  });
});
