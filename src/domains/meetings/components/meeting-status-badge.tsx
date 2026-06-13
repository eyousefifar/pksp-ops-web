import { Badge } from "@/components/ui/badge";
import type { Meeting } from "../model";

interface MeetingStatusBadgeProps {
  status: Meeting["status"];
}

export function MeetingStatusBadge({ status }: MeetingStatusBadgeProps) {
  const tone: Record<string, "neutral" | "success" | "danger" | "info"> = {
    Open: "neutral",
    Completed: "success",
    Closed: "info",
    Cancelled: "danger",
  };

  const label: Record<string, string> = {
    Open: "باز",
    Completed: "تکمیل شده",
    Closed: "بسته",
    Cancelled: "لغو شده",
  };

  return <Badge tone={tone[status] ?? "neutral"}>{label[status] ?? status}</Badge>;
}
