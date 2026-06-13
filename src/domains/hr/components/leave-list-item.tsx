import Link from "next/link";
import type { LeaveApplication } from "../model";
import { LeaveStatusBadge } from "./leave-status-badge";
import { hrCopy } from "../copy";

interface LeaveListItemProps {
  leave: LeaveApplication;
}

export function LeaveListItem({ leave }: LeaveListItemProps) {
  return (
    <Link
      href={`/hr/leave/${encodeURIComponent(leave.name)}`}
      className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text">
            {leave.employee_name || leave.employee}
          </span>
          <LeaveStatusBadge status={leave.status} />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-soft">
          <span>{hrCopy.leave.types[leave.leave_type]}</span>
          <span>از {leave.from_date} تا {leave.to_date}</span>
          {leave.total_leave_days !== undefined && <span>{leave.total_leave_days} روز</span>}
        </div>
      </div>
    </Link>
  );
}
