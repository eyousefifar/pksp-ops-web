import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import { fixtureModuleAccess } from "@/domains/platform/permissions";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { getCurrentUser } from "@/lib/auth/current-user";

type ModuleShellLayoutProps = {
  children: ReactNode;
  activeHref: string;
};

export async function ModuleShellLayout({ children, activeHref }: ModuleShellLayoutProps) {
  const currentUser = await getCurrentUser();
  const frappeConfig = getFrappeRuntimeConfig();

  if (frappeConfig.status === "enabled" && !currentUser) {
    redirect(`/login?next=${encodeURIComponent(activeHref)}`);
  }

  // QA-006: module route families render their own screens, so layout-level
  // wrapping gives them the same global navigation as Documents and Reports.
  // QA-011: the same shell boundary also blocks ERPNext-backed module pages
  // from rendering through service-token fallback when no app session exists.
  return (
    <AppShell activeHref={activeHref} currentUser={currentUser} moduleAccess={currentUser?.modules ?? fixtureModuleAccess()}>
      {children}
    </AppShell>
  );
}
