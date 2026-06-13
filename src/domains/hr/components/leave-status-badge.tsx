import { Badge } from "@/components/ui/badge";
import type { LeaveApplication } from "../model";

interface LeaveStatusBadgeProps {
  status: LeaveApplication["status"];
}

export function LeaveStatusBadge({ status }: LeaveStatusBadgeProps) {
  const tone: Record<string, "neutral" | "success" | "warning" | "danger"> = {
    Draft: "neutral",
    Open: "warning",
    Approved: "success",
    Rejected: "danger",
    Cancelled: "danger",
  };

  const label: Record<string, string> = {
    Draft: "پیش‌نویس",
    Open: "در انتظار",
    Approved: "تایید شده",
    Rejected: "رد شده",
    Cancelled: "لغو شده",
  };

  return <Badge tone={tone[status] ?? "neutral"}>{label[status] ?? status}</Badge>;
}
