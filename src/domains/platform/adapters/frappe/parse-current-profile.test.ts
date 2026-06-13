import { describe, expect, it } from "vitest";
import { parseCurrentProfile } from "@/domains/platform/adapters/frappe/parse-current-profile";

describe("parse current profile", () => {
  it("normalizes ERPNext profile roles into platform module access", () => {
    const profile = parseCurrentProfile({
      email: "user@example.com",
      full_name: "کاربر تست",
      roles: ["PKSP Correspondence User"],
    });

    expect(profile).toMatchObject({
      email: "user@example.com",
      fullNameFa: "کاربر تست",
      source: "erpnext",
    });
    expect(profile.modules.find((module) => module.code === "CORR")?.canRead).toBe(true);
    expect(profile.modules.find((module) => module.code === "DOC")?.canRead).toBe(false);
  });
});
