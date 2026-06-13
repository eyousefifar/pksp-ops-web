import { describe, expect, it } from "vitest";
import { normalizeDigits } from "@/lib/jalali/normalize-digits";

describe("normalizeDigits", () => {
  it("converts Persian and Arabic digits to ASCII digits", () => {
    expect(normalizeDigits("۱۲۳-٤٥٦")).toBe("123-456");
  });
});

