import Link from "next/link";
import type { Attendance } from "../model";
import { AttendanceStatusBadge } from "./attendance-status-badge";
import { formatJalaliDate } from "@/lib/jalali/format";

interface AttendanceListItemProps {
  attendance: Attendance;
}

export function AttendanceListItem({ attendance }: AttendanceListItemProps) {
  return (
    <Link
      href={`/hr/attendance/${encodeURIComponent(attendance.name)}`}
      className="block rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-text">{attendance.name}</span>
            <AttendanceStatusBadge status={attendance.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">
            {attendance.employee_name || attendance.employee}
          </p>
          {attendance.remarks && (
            <p className="mt-1 truncate text-sm text-text-soft">{attendance.remarks}</p>
          )}
        </div>
        <div className="text-left">
          <p className="text-sm font-semibold text-text">
            {attendance.attendance_date ? formatJalaliDate(attendance.attendance_date) : "—"}
          </p>
          {attendance.working_hours !== undefined && attendance.working_hours > 0 && (
            <p className="mt-0.5 text-xs text-text-soft">
              {attendance.working_hours} ساعت
            </p>
          )}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs text-text-soft">
        {attendance.in_time && <span>ورود: {attendance.in_time}</span>}
        {attendance.out_time && <span>· خروج: {attendance.out_time}</span>}
        {attendance.shift && <span>· شیفت: {attendance.shift}</span>}
      </div>
    </Link>
  );
}
