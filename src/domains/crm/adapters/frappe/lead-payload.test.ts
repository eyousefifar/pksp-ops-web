import { describe, expect, it } from "vitest";
import { leadSchema } from "../../model";
import { buildLeadPayload } from "./lead-payload";

describe("buildLeadPayload", () => {
  it("maps textarea notes to ERPNext CRM Note child rows", () => {
    expect(
      buildLeadPayload({
        lead_name: "QA Lead",
        status: "Open",
        notes: " Follow up after call ",
      }),
    ).toEqual({
      lead_name: "QA Lead",
      status: "Open",
      notes: [{ note: "Follow up after call" }],
    });
  });

  it("omits blank notes instead of sending an invalid string", () => {
    expect(
      buildLeadPayload({
        lead_name: "QA Lead",
        status: "Open",
        utm_source: "Website",
        notes: "   ",
      }),
    ).toEqual({
      lead_name: "QA Lead",
      status: "Open",
      utm_source: "Website",
    });
  });

  it("parses ERPNext CRM Note rows as lead notes", () => {
    const lead = leadSchema.parse({
      name: "CRM-LEAD-2026-00058",
      lead_name: "QA Lead",
      status: "Open",
      notes: [{ note: "Follow up after call", added_by: "user@example.com" }],
      modified: "2026-06-11 15:36:21.103542",
    });

    expect(lead.notes?.[0]?.note).toBe("Follow up after call");
  });
});
