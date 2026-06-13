import type { ReactNode } from "react";
import { ModuleShellLayout } from "@/components/app-shell/module-shell-layout";

export default function HrLayout({ children }: { children: ReactNode }) {
  return <ModuleShellLayout activeHref="/hr/leave">{children}</ModuleShellLayout>;
}
