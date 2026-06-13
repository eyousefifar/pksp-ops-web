import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBadge } from "@/components/ui/status-badge";

describe("StatusBadge", () => {
  it("renders Persian labels for workflow states", () => {
    render(<StatusBadge status="returned" />);
    expect(screen.getByText("برگشت داده شده")).toBeInTheDocument();
  });
});

