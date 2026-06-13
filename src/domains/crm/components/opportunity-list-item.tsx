import Link from "next/link";
import { type Opportunity } from "../model";
import { OpportunityStatusBadge } from "./opportunity-status-badge";
import { formatJalaliDateTime, formatIrr } from "@/lib/jalali/format";

interface OpportunityListItemProps {
  opportunity: Opportunity;
}

export function OpportunityListItem({ opportunity }: OpportunityListItemProps) {
  return (
    <Link
      href={`/crm/opportunities/${encodeURIComponent(opportunity.name)}`}
      className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text">
            {opportunity.customer_name || opportunity.title || opportunity.name}
          </span>
          <OpportunityStatusBadge status={opportunity.status} />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-soft">
          {opportunity.opportunity_amount && opportunity.opportunity_amount > 0 && (
            <span className="font-medium text-text">{formatIrr(opportunity.opportunity_amount)}</span>
          )}
          {opportunity.sales_stage && <span>{opportunity.sales_stage}</span>}
          {opportunity.probability !== undefined && <span>{opportunity.probability}%</span>}
          {opportunity.expected_closing && <span>تا {opportunity.expected_closing}</span>}
          <span>{formatJalaliDateTime(opportunity.modified)}</span>
        </div>
      </div>
    </Link>
  );
}
