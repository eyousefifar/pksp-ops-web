import { Badge } from "@/components/ui/badge";
import type { ExpenseClaim } from "../model";
import { expenseCopy } from "../copy";

const toneMap: Record<ExpenseClaim["status"], React.ComponentProps<typeof Badge>["tone"]> = {
  Draft: "neutral",
  Submitted: "info",
  Approved: "success",
  Rejected: "danger",
  Cancelled: "warning",
};

interface ExpenseStatusBadgeProps {
  status: ExpenseClaim["status"];
}

export function ExpenseStatusBadge({ status }: ExpenseStatusBadgeProps) {
  return <Badge tone={toneMap[status]}>{expenseCopy.statuses[status] ?? status}</Badge>;
}
