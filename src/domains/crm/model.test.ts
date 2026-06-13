import { describe, expect, it } from "vitest";
import {
  communicationCreateInputSchema,
  communicationMediumValues,
  communicationTypeValues,
  customerCreateInputSchema,
  customerSchema,
  leadSchema,
  opportunitySchema,
} from "./model";

describe("CRM model option compatibility", () => {
  it("accepts ERPNext Lead.status value Lead", () => {
    const parsed = leadSchema.safeParse({
      name: "CRM-LEAD-0001",
      lead_name: "QA Lead",
      status: "Lead",
      modified: "2026-06-11T00:00:00.000Z",
    });

    expect(parsed.success).toBe(true);
  });

  it("accepts ERPNext Customer.customer_type value Partnership", () => {
    const parsed = customerSchema.safeParse({
      name: "QA Customer",
      customer_name: "QA Customer",
      customer_type: "Partnership",
      customer_group: "Commercial",
      territory: "Iran",
      modified: "2026-06-11T00:00:00.000Z",
    });

    expect(parsed.success).toBe(true);
  });

  it("does not expose unsupported Customer marketing fields", () => {
    const created = customerCreateInputSchema.parse({
      customer_name: "QA Customer",
      customer_type: "Company",
      customer_group: "Commercial",
      territory: "Iran",
      marketing: true,
    });
    const customer = customerSchema.parse({
      name: "QA Customer",
      customer_name: "QA Customer",
      customer_type: "Company",
      customer_group: "Commercial",
      territory: "Iran",
      marketing: 1,
      modified: "2026-06-13T00:00:00.000Z",
    });

    expect(created).not.toHaveProperty("marketing");
    expect(customer).not.toHaveProperty("marketing");
  });

  it("parses ERPNext Lead and Opportunity UTM source fields", () => {
    const lead = leadSchema.parse({
      name: "CRM-LEAD-0001",
      lead_name: "QA Lead",
      status: "Open",
      utm_source: "Website",
      modified: "2026-06-11T00:00:00.000Z",
    });
    const opportunity = opportunitySchema.parse({
      name: "CRM-OPP-0001",
      opportunity_from: "Lead",
      party_name: "CRM-LEAD-0001",
      status: "Open",
      utm_source: "Website",
      modified: "2026-06-11T00:00:00.000Z",
    });

    expect(lead.utm_source).toBe("Website");
    expect(opportunity.utm_source).toBe("Website");
  });

  it("matches live ERPNext Communication type and medium options", () => {
    expect(communicationTypeValues).toEqual(["Communication", "Automated Message"]);
    expect(communicationMediumValues).toEqual([
      "Email",
      "Chat",
      "Phone",
      "SMS",
      "Event",
      "Meeting",
      "Visit",
      "Other",
    ]);

    expect(
      communicationCreateInputSchema.parse({
        subject: "QA Activity",
        communication_medium: "Event",
        communication_type: "Automated Message",
        reference_doctype: "Lead",
        reference_name: "CRM-LEAD-0001",
      }),
    ).toMatchObject({
      communication_medium: "Event",
      communication_type: "Automated Message",
    });
  });

  it("rejects Communication types that live ERPNext does not allow", () => {
    const base = {
      subject: "QA Activity",
      communication_medium: "Phone",
      reference_doctype: "Lead",
      reference_name: "CRM-LEAD-0001",
    };

    expect(() => communicationCreateInputSchema.parse({ ...base, communication_type: "Comment" })).toThrow();
    expect(() => communicationCreateInputSchema.parse({ ...base, communication_type: "Feedback" })).toThrow();
  });
});
