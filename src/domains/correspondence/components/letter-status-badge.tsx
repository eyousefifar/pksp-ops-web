import { Badge } from "@/components/ui/badge";
import type { CorrespondenceLetter } from "../model";

interface LetterStatusBadgeProps {
  status: CorrespondenceLetter["status"];
}

export function LetterStatusBadge({ status }: LetterStatusBadgeProps) {
  const tone: Record<string, "neutral" | "success" | "warning" | "danger" | "info"> = {
    Draft: "neutral",
    Registered: "info",
    "In Review": "warning",
    Returned: "warning",
    Approved: "success",
    Sent: "success",
    Archived: "info",
    Rejected: "danger",
    Cancelled: "danger",
  };

  const label: Record<string, string> = {
    Draft: "پیش‌نویس",
    Registered: "ثبت شده",
    "In Review": "در حال بررسی",
    Returned: "برگشت داده شده",
    Approved: "تایید شده",
    Sent: "ارسال شده",
    Archived: "بایگانی",
    Rejected: "رد شده",
    Cancelled: "لغو شده",
  };

  return <Badge tone={tone[status] ?? "neutral"}>{label[status] ?? status}</Badge>;
}
