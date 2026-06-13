import { Badge } from "@/components/ui/badge";
import type { ProjectTask } from "../model";
import { projectsCopy } from "../copy";

const toneMap: Record<ProjectTask["status"], React.ComponentProps<typeof Badge>["tone"]> = {
  Open: "info",
  Working: "warning",
  "Pending Review": "neutral",
  Overdue: "danger",
  Template: "neutral",
  Completed: "success",
  Cancelled: "danger",
};

interface ProjectTaskStatusBadgeProps {
  status: ProjectTask["status"];
}

export function ProjectTaskStatusBadge({ status }: ProjectTaskStatusBadgeProps) {
  return <Badge tone={toneMap[status]}>{projectsCopy.task.statuses[status] ?? status}</Badge>;
}
