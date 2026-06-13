import type { ReactNode } from "react";
import { ModuleShellLayout } from "@/components/app-shell/module-shell-layout";

export default function TasksLayout({ children }: { children: ReactNode }) {
  return <ModuleShellLayout activeHref="/tasks">{children}</ModuleShellLayout>;
}
