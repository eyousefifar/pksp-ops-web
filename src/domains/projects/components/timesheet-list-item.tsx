import Link from "next/link";
import type { Timesheet } from "../model";
import { TimesheetStatusBadge } from "./timesheet-status-badge";
import { formatJalaliDate } from "@/lib/jalali/format";

interface TimesheetListItemProps {
  timesheet: Timesheet;
}

export function TimesheetListItem({ timesheet }: TimesheetListItemProps) {
  return (
    <Link
      href={`/projects/timesheets/${encodeURIComponent(timesheet.name)}`}
      className="block rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-text">{timesheet.name}</span>
            <TimesheetStatusBadge status={timesheet.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">
            {timesheet.employee_name || timesheet.employee}
          </p>
        </div>
        <div className="text-left">
          {timesheet.total_hours !== undefined && (
            <p className="text-sm font-semibold text-text">{timesheet.total_hours} ساعت</p>
          )}
          {timesheet.start_date && (
            <p className="mt-0.5 text-xs text-text-soft">
              {formatJalaliDate(timesheet.start_date)}
            </p>
          )}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs text-text-soft">
        {timesheet.parent_project && <span>پروژه: {timesheet.parent_project}</span>}
        {timesheet.total_billable_hours !== undefined && (
          <span>· قابل‌فاکتور: {timesheet.total_billable_hours} ساعت</span>
        )}
      </div>
    </Link>
  );
}
