import type { ReactNode } from "react";
import { ModuleShellLayout } from "@/components/app-shell/module-shell-layout";

export default function MeetingsLayout({ children }: { children: ReactNode }) {
  return <ModuleShellLayout activeHref="/meetings">{children}</ModuleShellLayout>;
}
