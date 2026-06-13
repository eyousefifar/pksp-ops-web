import { describe, expect, it } from "vitest";
import { FrappeRequestError } from "@/lib/frappe/errors";
import { normalizeHrMutationError } from "./hr-errors";

describe("normalizeHrMutationError", () => {
  it("maps missing Employee link validation to a targeted HR message", () => {
    const error = new FrappeRequestError({
      status: 417,
      message: "LinkValidationError: Could not find Employee: pksp.e2e@example.com",
      userMessageFa: "ارتباط با ERPNext برقرار نشد.",
      payload: {
        exc_type: "LinkValidationError",
        exception: "frappe.exceptions.LinkValidationError",
      },
    });

    expect(normalizeHrMutationError(error, "generic")).toContain("کد کارمند");
    expect(normalizeHrMutationError(error, "generic")).toContain("Employee معتبر");
  });

  it("keeps safe ERPNext auth/permission messages for known statuses", () => {
    const error = new FrappeRequestError({
      status: 403,
      message: "Forbidden",
      userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
    });

    expect(normalizeHrMutationError(error, "generic")).toBe("شما به این عملیات در ERPNext دسترسی ندارید.");
  });

  it("uses the action fallback for unrelated mutation errors", () => {
    expect(normalizeHrMutationError(new Error("boom"), "fallback")).toBe("fallback");
  });
});

