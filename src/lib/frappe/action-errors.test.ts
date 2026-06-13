import { describe, expect, it } from "vitest";
import { mutationErrorMessage } from "./action-errors";
import { FrappeRequestError } from "./errors";

describe("mutationErrorMessage", () => {
  it("preserves safe ERPNext permission and validation categories", () => {
    expect(
      mutationErrorMessage(
        new FrappeRequestError({ status: 403, message: "Forbidden", userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید." }),
        "fallback",
      ),
    ).toBe("شما به این عملیات در ERPNext دسترسی ندارید.");

    expect(
      mutationErrorMessage(
        new FrappeRequestError({ status: 417, message: "Validation", userMessageFa: "داده‌های ارسالی با قوانین ERPNext سازگار نیست." }),
        "fallback",
      ),
    ).toBe("داده‌های ارسالی با قوانین ERPNext سازگار نیست.");
  });

  it("uses the module fallback for non-ERPNext failures", () => {
    expect(mutationErrorMessage(new Error("parse failed"), "ثبت با خطا مواجه شد.")).toBe("ثبت با خطا مواجه شد.");
  });
});
