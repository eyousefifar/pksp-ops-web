import { Badge } from "@/components/ui/badge";
import { type OpportunityStatus } from "../model";
import { crmCopy } from "../copy";
import { cn } from "@/lib/utils";

const statusToneMap: Record<OpportunityStatus, "neutral" | "info" | "warning" | "success" | "danger"> = {
  Open: "info",
  Quotation: "warning",
  Converted: "success",
  Lost: "danger",
  Replied: "warning",
  Closed: "neutral",
};

interface OpportunityStatusBadgeProps {
  status: OpportunityStatus;
  className?: string;
}

export function OpportunityStatusBadge({ status, className }: OpportunityStatusBadgeProps) {
  return (
    <Badge tone={statusToneMap[status]} className={cn(className)}>
      {crmCopy.opportunity.statuses[status] ?? status}
    </Badge>
  );
}
