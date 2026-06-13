import {
  canReadModule,
  fixtureModuleAccess,
  platformModules,
  type PlatformModuleAccess,
  type PlatformModuleCode,
} from "@/domains/platform/permissions";
import type { CurrentUser } from "@/lib/auth/model";
import type { FrappeRuntimeConfig } from "@/lib/env/server";

export type ModuleRouteState =
  | {
      status: "login_required";
      nextPath: string;
    }
  | {
      status: "forbidden";
      module: (typeof platformModules)[number];
      moduleAccess: PlatformModuleAccess[];
    }
  | {
      status: "ready";
      module: (typeof platformModules)[number];
      moduleAccess: PlatformModuleAccess[];
      source: "fixture" | "user";
    };

export function resolveModuleRouteState({
  code,
  currentUser,
  frappeConfig,
}: {
  code: PlatformModuleCode;
  currentUser: CurrentUser | null;
  frappeConfig: FrappeRuntimeConfig;
}): ModuleRouteState {
  const targetModule = platformModules.find((item) => item.code === code);

  if (!targetModule) {
    throw new Error(`Unknown platform module: ${code}`);
  }

  if (frappeConfig.status === "enabled" && !currentUser) {
    return {
      status: "login_required",
      nextPath: targetModule.href,
    };
  }

  if (!currentUser) {
    return {
      status: "ready",
      module: targetModule,
      moduleAccess: fixtureModuleAccess(),
      source: "fixture",
    };
  }

  if (!canReadModule(currentUser.modules, code)) {
    return {
      status: "forbidden",
      module: targetModule,
      moduleAccess: currentUser.modules,
    };
  }

  return {
    status: "ready",
    module: targetModule,
    moduleAccess: currentUser.modules,
    source: "user",
  };
}
