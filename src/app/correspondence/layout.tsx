import type { ReactNode } from "react";
import { ModuleShellLayout } from "@/components/app-shell/module-shell-layout";

export default function CorrespondenceLayout({ children }: { children: ReactNode }) {
  return <ModuleShellLayout activeHref="/correspondence">{children}</ModuleShellLayout>;
}
