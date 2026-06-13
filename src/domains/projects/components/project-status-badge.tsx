import { Badge } from "@/components/ui/badge";
import type { Project } from "../model";
import { projectsCopy } from "../copy";

const toneMap: Record<Project["status"], React.ComponentProps<typeof Badge>["tone"]> = {
  Open: "info",
  Completed: "success",
  Cancelled: "danger",
};

interface ProjectStatusBadgeProps {
  status: Project["status"];
}

export function ProjectStatusBadge({ status }: ProjectStatusBadgeProps) {
  return <Badge tone={toneMap[status]}>{projectsCopy.project.statuses[status] ?? status}</Badge>;
}
