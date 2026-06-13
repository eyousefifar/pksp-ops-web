import { Badge } from "@/components/ui/badge";
import type { Task } from "../model";

interface TaskStatusBadgeProps {
  status: Task["status"];
}

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const tone: Record<string, "neutral" | "success" | "danger"> = {
    Open: "neutral",
    Closed: "success",
    Cancelled: "danger",
  };

  const label: Record<string, string> = {
    Open: "باز",
    Closed: "بسته",
    Cancelled: "لغو شده",
  };

  return <Badge tone={tone[status] ?? "neutral"}>{label[status] ?? status}</Badge>;
}
