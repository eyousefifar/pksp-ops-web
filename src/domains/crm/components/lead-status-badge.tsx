import { Badge } from "@/components/ui/badge";
import { type LeadStatus } from "../model";
import { crmCopy } from "../copy";
import { cn } from "@/lib/utils";

const statusToneMap: Record<LeadStatus, "neutral" | "info" | "warning" | "success" | "danger"> = {
  Lead: "info",
  Open: "info",
  Replied: "warning",
  Opportunity: "success",
  Quotation: "info",
  "Lost Quotation": "danger",
  Interested: "warning",
  Converted: "success",
  "Do Not Contact": "neutral",
};

interface LeadStatusBadgeProps {
  status: LeadStatus;
  className?: string;
}

export function LeadStatusBadge({ status, className }: LeadStatusBadgeProps) {
  return (
    <Badge tone={statusToneMap[status]} className={cn(className)}>
      {crmCopy.lead.statuses[status] ?? status}
    </Badge>
  );
}
