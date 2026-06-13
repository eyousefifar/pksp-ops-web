import type { ReactNode } from "react";
import { ModuleShellLayout } from "@/components/app-shell/module-shell-layout";

export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return <ModuleShellLayout activeHref="/projects">{children}</ModuleShellLayout>;
}
