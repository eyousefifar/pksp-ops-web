import { Badge } from "@/components/ui/badge";
import type { Task } from "../model";

interface TaskPriorityBadgeProps {
  priority: Task["priority"];
}

export function TaskPriorityBadge({ priority }: TaskPriorityBadgeProps) {
  const tone: Record<string, "neutral" | "warning" | "danger"> = {
    Low: "neutral",
    Medium: "warning",
    High: "danger",
  };

  const label: Record<string, string> = {
    Low: "پایین",
    Medium: "متوسط",
    High: "بالا",
  };

  return <Badge tone={tone[priority] ?? "neutral"}>{label[priority] ?? priority}</Badge>;
}
