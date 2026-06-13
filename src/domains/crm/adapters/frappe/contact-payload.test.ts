import { describe, expect, it } from "vitest";
import { buildContactPayload } from "./contact-payload";

describe("buildContactPayload", () => {
  it("maps email and phone form fields into ERPNext Contact child tables", () => {
    expect(
      buildContactPayload({
        first_name: "QA",
        last_name: "Contact",
        company_name: "E2E Customer",
        email_id: " qa-contact@example.com ",
        phone: " 02112345678 ",
        mobile_no: " 09129876543 ",
        links: [{ link_doctype: "Customer", link_name: "E2E Customer" }],
      }),
    ).toEqual({
      first_name: "QA",
      last_name: "Contact",
      company_name: "E2E Customer",
      links: [{ link_doctype: "Customer", link_name: "E2E Customer" }],
      email_ids: [{ email_id: "qa-contact@example.com", is_primary: 1 }],
      phone_nos: [
        { phone: "02112345678", is_primary_phone: 1, is_primary_mobile_no: 0 },
        { phone: "09129876543", is_primary_phone: 0, is_primary_mobile_no: 1 },
      ],
    });
  });

  it("omits child tables when the contact fields are blank", () => {
    expect(
      buildContactPayload({
        first_name: "QA",
        email_id: "",
        phone: " ",
        mobile_no: "",
      }),
    ).toEqual({
      first_name: "QA",
    });
  });
});
