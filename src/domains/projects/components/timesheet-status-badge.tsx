import { Badge } from "@/components/ui/badge";
import type { Timesheet } from "../model";
import { projectsCopy } from "../copy";

const toneMap: Record<Timesheet["status"], React.ComponentProps<typeof Badge>["tone"]> = {
  Draft: "neutral",
  Submitted: "info",
  "Partially Billed": "warning",
  Billed: "success",
  Payslip: "neutral",
  Completed: "success",
  Cancelled: "danger",
};

interface TimesheetStatusBadgeProps {
  status: Timesheet["status"];
}

export function TimesheetStatusBadge({ status }: TimesheetStatusBadgeProps) {
  return <Badge tone={toneMap[status]}>{projectsCopy.timesheet.statuses[status] ?? status}</Badge>;
}
