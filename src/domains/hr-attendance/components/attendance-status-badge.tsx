import { Badge } from "@/components/ui/badge";
import type { Attendance } from "../model";
import { attendanceCopy } from "../copy";

const toneMap: Record<Attendance["status"], React.ComponentProps<typeof Badge>["tone"]> = {
  Present: "success",
  Absent: "danger",
  "On Leave": "warning",
  "Half Day": "info",
  "Work From Home": "neutral",
};

interface AttendanceStatusBadgeProps {
  status: Attendance["status"];
}

export function AttendanceStatusBadge({ status }: AttendanceStatusBadgeProps) {
  return <Badge tone={toneMap[status]}>{attendanceCopy.statuses[status] ?? status}</Badge>;
}
