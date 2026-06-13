import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "./input";
import { Select } from "./select";
import { Textarea } from "./textarea";

describe("shared form controls", () => {
  it("associates generated input, select, and textarea errors with their controls", () => {
    render(
      <>
        <Input name="email" label="Email" error="Email is required" />
        <Select
          name="status"
          label="Status"
          error="Status is required"
          options={[
            { value: "", label: "Choose" },
            { value: "Open", label: "Open" },
          ]}
        />
        <Textarea name="notes" label="Notes" error="Notes are required" />
      </>,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-describedby", "email-error");
    expect(screen.getByText("Email is required")).toHaveAttribute("id", "email-error");
    expect(screen.getByLabelText("Status")).toHaveAttribute("aria-describedby", "status-error");
    expect(screen.getByText("Status is required")).toHaveAttribute("id", "status-error");
    expect(screen.getByLabelText("Notes")).toHaveAttribute("aria-describedby", "notes-error");
    expect(screen.getByText("Notes are required")).toHaveAttribute("id", "notes-error");
  });

  it("preserves caller-provided descriptions when adding generated errors", () => {
    render(<Textarea name="summary" label="Summary" aria-describedby="summary-hint" error="Summary is required" />);

    expect(screen.getByLabelText("Summary")).toHaveAttribute("aria-describedby", "summary-hint summary-error");
  });
});
