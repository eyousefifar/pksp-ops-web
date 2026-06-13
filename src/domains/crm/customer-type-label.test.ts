import { describe, expect, it } from "vitest";
import { getCustomerTypeLabel } from "./customer-type-label";

describe("getCustomerTypeLabel", () => {
  it("labels every ERPNext-supported customer type", () => {
    expect(getCustomerTypeLabel("Company")).toBe("شرکت");
    expect(getCustomerTypeLabel("Individual")).toBe("شخص");
    expect(getCustomerTypeLabel("Partnership")).toBe("شراکت");
  });

  it("falls back to the raw value for future ERPNext customer types", () => {
    expect(getCustomerTypeLabel("Consortium")).toBe("Consortium");
  });
});
