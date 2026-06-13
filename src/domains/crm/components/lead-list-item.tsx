import Link from "next/link";
import { type Lead } from "../model";
import { LeadStatusBadge } from "./lead-status-badge";
import { formatJalaliDateTime } from "@/lib/jalali/format";

interface LeadListItemProps {
  lead: Lead;
}

export function LeadListItem({ lead }: LeadListItemProps) {
  return (
    <Link
      href={`/crm/leads/${encodeURIComponent(lead.name)}`}
      className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text">{lead.lead_name}</span>
          <LeadStatusBadge status={lead.status} />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-soft">
          {lead.company_name && <span>{lead.company_name}</span>}
          {lead.email_id && <span>{lead.email_id}</span>}
          {lead.phone && <span>{lead.phone}</span>}
          <span>{formatJalaliDateTime(lead.modified)}</span>
        </div>
      </div>
    </Link>
  );
}
