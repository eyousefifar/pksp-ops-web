import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "./contact-form";
import { crmCopy } from "../copy";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
  }),
}));

vi.mock("../usecases/create-contact-action", () => ({
  createContactAction: vi.fn(),
}));

describe("ContactForm", () => {
  afterEach(() => {
    cleanup();
  });

  it("prefills company_name when launched from a Customer detail link", () => {
    render(<ContactForm linkDoctype="Customer" linkName="E2E Customer 2026" />);

    expect(screen.getByLabelText(crmCopy.contact.fields.company_name)).toHaveValue("E2E Customer 2026");
  });
});
