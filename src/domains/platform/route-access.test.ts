import { describe, expect, it } from "vitest";
import { buildModuleAccess } from "@/domains/platform/permissions";
import { resolveModuleRouteState } from "@/domains/platform/route-access";
import type { CurrentUser } from "@/lib/auth/model";
import type { FrappeRuntimeConfig } from "@/lib/env/server";

const disabledConfig: FrappeRuntimeConfig = {
  status: "disabled",
  reason: "missing_base_url",
};

const enabledConfig: FrappeRuntimeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: { type: "none" },
};

function userWithRoles(roles: string[]): CurrentUser {
  return {
    email: "user@example.com",
    fullNameFa: "کاربر تست",
    roles,
    modules: buildModuleAccess(roles),
    source: "erpnext",
  };
}

describe("module route access", () => {
  it("allows fixture access when ERPNext is not configured", () => {
    expect(resolveModuleRouteState({ code: "CORR", currentUser: null, frappeConfig: disabledConfig })).toMatchObject({
      status: "ready",
      source: "fixture",
    });
  });

  it("requires login when ERPNext is configured and no user is present", () => {
    expect(resolveModuleRouteState({ code: "CORR", currentUser: null, frappeConfig: enabledConfig })).toEqual({
      status: "login_required",
      nextPath: "/correspondence",
    });
  });

  it("forbids signed-in users without the module role", () => {
    expect(
      resolveModuleRouteState({
        code: "DOC",
        currentUser: userWithRoles(["PKSP Task User"]),
        frappeConfig: enabledConfig,
      }),
    ).toMatchObject({
      status: "forbidden",
    });
  });
});
