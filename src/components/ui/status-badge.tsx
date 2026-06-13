import { Badge } from "@/components/ui/badge";

type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

const statusMap = {
  draft: ["پیش نویس", "neutral"],
  submitted: ["ثبت شده", "info"],
  in_review: ["در حال بررسی", "info"],
  needs_action: ["نیازمند اقدام", "warning"],
  returned: ["برگشت داده شده", "warning"],
  approved: ["تایید شده", "success"],
  rejected: ["رد شده", "danger"],
  cancelled: ["لغو شده", "neutral"],
  archived: ["بایگانی شده", "neutral"],
  paid: ["پرداخت شده", "success"],
  overdue: ["دیرکرد دارد", "danger"],
} satisfies Record<string, [string, StatusTone]>;

export type WorkflowStatus = keyof typeof statusMap;

type StatusBadgeProps = {
  status: WorkflowStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const [label, tone] = statusMap[status];
  return <Badge tone={tone}>{label}</Badge>;
}

