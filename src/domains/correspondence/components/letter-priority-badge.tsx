import { Badge } from "@/components/ui/badge";
import type { CorrespondenceLetter } from "../model";

interface LetterPriorityBadgeProps {
  priority: CorrespondenceLetter["priority"];
}

export function LetterPriorityBadge({ priority }: LetterPriorityBadgeProps) {
  const tone: Record<string, "neutral" | "warning" | "danger"> = {
    Low: "neutral",
    Normal: "warning",
    High: "danger",
  };

  const label: Record<string, string> = {
    Low: "پایین",
    Normal: "متوسط",
    High: "بالا",
    Urgent: "فوری",
  };

  return <Badge tone={tone[priority] ?? "neutral"}>{label[priority] ?? priority}</Badge>;
}
