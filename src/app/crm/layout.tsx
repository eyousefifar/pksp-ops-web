import type { ReactNode } from "react";
import { ModuleShellLayout } from "@/components/app-shell/module-shell-layout";

export default function CrmLayout({ children }: { children: ReactNode }) {
  return <ModuleShellLayout activeHref="/crm/leads">{children}</ModuleShellLayout>;
}
