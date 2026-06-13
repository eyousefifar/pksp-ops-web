import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { crmCopy } from "../copy";
import { CommunicationForm } from "./communication-form";
import { CustomerForm } from "./customer-form";
import { LeadForm } from "./lead-form";
import { OpportunityForm } from "./opportunity-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("../usecases/create-communication-action", () => ({
  createCommunicationAction: vi.fn(),
}));

vi.mock("../usecases/create-customer-action", () => ({
  createCustomerAction: vi.fn(),
}));

vi.mock("../usecases/create-lead-action", () => ({
  createLeadAction: vi.fn(),
}));

vi.mock("../usecases/update-lead-action", () => ({
  updateLeadAction: vi.fn(),
}));

vi.mock("../usecases/create-opportunity-action", () => ({
  createOpportunityAction: vi.fn(),
}));

describe("CRM form labels", () => {
  afterEach(() => {
    cleanup();
  });

  it("associates activity labels with their controls", () => {
    render(<CommunicationForm referenceDoctype="Lead" referenceName="CRM-LEAD-0001" />);

    expect(screen.getByLabelText(crmCopy.activity.fields.communication_medium)).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Event" })).toHaveValue("Event");
    expect(screen.getByLabelText(crmCopy.activity.fields.content)).toBeInTheDocument();
  });

  it("associates lead labels with their controls", () => {
    const { container } = render(<LeadForm linkOptions={{ utmSources: [{ value: "Website" }] }} />);

    expect(screen.getByLabelText(crmCopy.lead.fields.status)).toBeInTheDocument();
    expect(screen.getByRole("option", { name: crmCopy.lead.statuses.Lead })).toHaveValue("Lead");
    expect(screen.getByLabelText(crmCopy.lead.fields.utm_source)).toHaveAttribute("name", "utm_source");
    expect(screen.getByLabelText(crmCopy.lead.fields.utm_source)).toHaveAttribute("list", "utm_source-options");
    expect(container.querySelector('input[name="source"]')).toBeNull();
    expect(screen.getByLabelText(crmCopy.lead.fields.notes)).toBeInTheDocument();
  });

  it("associates customer labels with their controls", () => {
    render(<CustomerForm linkOptions={{ territories: [{ value: "Iran" }] }} />);

    expect(screen.getByLabelText(crmCopy.customer.fields.customer_type)).toBeInTheDocument();
    expect(screen.getByRole("option", { name: crmCopy.customer.types.Partnership })).toHaveValue("Partnership");
    expect(screen.getByLabelText(crmCopy.customer.fields.territory)).toHaveAttribute("list", "territory-options");
  });

  it("associates opportunity labels with their controls", () => {
    const { container } = render(
      <OpportunityForm linkOptions={{ parties: [{ value: "CRM-LEAD-0001" }], utmSources: [{ value: "Website" }] }} />,
    );

    expect(screen.getByLabelText(crmCopy.opportunity.fields.status)).toBeInTheDocument();
    expect(screen.getByLabelText(crmCopy.opportunity.fields.party_name)).toHaveAttribute("list", "party_name-options");
    expect(screen.getByLabelText(crmCopy.opportunity.fields.utm_source)).toHaveAttribute("name", "utm_source");
    expect(screen.getByLabelText(crmCopy.opportunity.fields.utm_source)).toHaveAttribute(
      "list",
      "utm_source-options",
    );
    expect(container.querySelector('input[name="source"]')).toBeNull();
  });
});
