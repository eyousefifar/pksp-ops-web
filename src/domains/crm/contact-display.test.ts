import { describe, expect, it } from "vitest";
import { getContactDisplayName, getContactEmail, getContactMobile, getContactPhone } from "./contact-display";

describe("getContactDisplayName", () => {
  it("uses the personal name when ERPNext provides first or last name", () => {
    expect(
      getContactDisplayName({
        name: "CONTACT-0001",
        first_name: "Sara",
        last_name: "Ahmadi",
        company_name: "PKSP",
        email_id: "sara@example.com",
      }),
    ).toBe("Sara Ahmadi");
  });

  it("falls back for customer-linked contacts that omit personal names", () => {
    expect(
      getContactDisplayName({
        name: "CONTACT-0002",
        first_name: "",
        last_name: "",
        company_name: "QA Customer Contact Fields 1781121232045",
        email_id: "customer@example.com",
      }),
    ).toBe("QA Customer Contact Fields 1781121232045");
  });

  it("never returns a blank title when only durable identifiers are present", () => {
    expect(
      getContactDisplayName({
        name: "CONTACT-0003",
        first_name: "",
        last_name: "",
        company_name: "",
        email_id: "linked@example.com",
      }),
    ).toBe("linked@example.com");

    expect(
      getContactDisplayName({
        name: "CONTACT-0004",
        first_name: " ",
        last_name: " ",
        company_name: " ",
        email_id: "",
      }),
    ).toBe("CONTACT-0004");
  });

  it("uses ERPNext Contact child rows when summary fields are blank", () => {
    const contact = {
      name: "CONTACT-0005",
      first_name: "",
      last_name: "",
      company_name: "",
      email_id: "",
      phone: "",
      mobile_no: "",
      email_ids: [{ email_id: "child@example.com", is_primary: true }],
      phone_nos: [
        { phone: "02112345678", is_primary_phone: true, is_primary_mobile_no: false },
        { phone: "09129876543", is_primary_phone: false, is_primary_mobile_no: true },
      ],
    };

    expect(getContactDisplayName(contact)).toBe("child@example.com");
    expect(getContactEmail(contact)).toBe("child@example.com");
    expect(getContactPhone(contact)).toBe("02112345678");
    expect(getContactMobile(contact)).toBe("09129876543");
  });
});
