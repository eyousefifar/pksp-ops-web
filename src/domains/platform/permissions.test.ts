import { describe, expect, it } from "vitest";
import { buildModuleAccess, canReadModule } from "@/domains/platform/permissions";

describe("platform permissions", () => {
  it("grants all platform modules to System Manager", () => {
    const modules = buildModuleAccess(["System Manager"]);

    expect(modules.every((module) => module.canRead)).toBe(true);
  });

  it("grants only matching module roles", () => {
    const modules = buildModuleAccess(["PKSP Task User"]);

    expect(canReadModule(modules, "TASK")).toBe(true);
    expect(canReadModule(modules, "CORR")).toBe(false);
  });
});
