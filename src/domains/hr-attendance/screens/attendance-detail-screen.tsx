import Link from "next/link";
import { notFound } from "next/navigation";
import { getAttendanceDetail } from "../adapters/frappe/get-attendance-detail";
import { attendanceResponseSchema, type Attendance } from "../model";
import { AttendanceStatusBadge } from "../components/attendance-status-badge";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { attendanceCopy } from "../copy";
import { formatJalaliDate, formatJalaliDateTime } from "@/lib/jalali/format";
import { Edit } from "lucide-react";

interface AttendanceDetailScreenProps {
  name: string;
}

export async function AttendanceDetailScreen({ name }: AttendanceDetailScreenProps) {
  let attendance: Attendance | null = null;

  try {
    const raw = await getAttendanceDetail(name);
    const parsed = attendanceResponseSchema.parse(raw);
    attendance = parsed.data;
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="حضور و غیاب" />;
  }

  if (!attendance) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-text">{attendance.name}</h1>
            <AttendanceStatusBadge status={attendance.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">
            {attendance.employee_name || attendance.employee}
          </p>
        </div>
        <Link href={`/hr/attendance/${encodeURIComponent(attendance.name)}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit size={14} className="ml-1" />
            {attendanceCopy.edit}
          </Button>
        </Link>
      </div>

      <div className="rounded-lg border border-border bg-surface p-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-text-soft">{attendanceCopy.fields.status}</dt>
            <dd className="text-sm font-medium text-text">
              {attendanceCopy.statuses[attendance.status] ?? attendance.status}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{attendanceCopy.fields.attendance_date}</dt>
            <dd className="text-sm font-medium text-text">
              {attendance.attendance_date ? formatJalaliDate(attendance.attendance_date) : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{attendanceCopy.fields.employee}</dt>
            <dd className="text-sm font-medium text-text">
              {attendance.employee_name || attendance.employee}
            </dd>
          </div>
          {attendance.shift && (
            <div>
              <dt className="text-xs text-text-soft">{attendanceCopy.fields.shift}</dt>
              <dd className="text-sm font-medium text-text">{attendance.shift}</dd>
            </div>
          )}
          {attendance.in_time && (
            <div>
              <dt className="text-xs text-text-soft">{attendanceCopy.fields.in_time}</dt>
              <dd className="text-sm font-medium text-text">{attendance.in_time}</dd>
            </div>
          )}
          {attendance.out_time && (
            <div>
              <dt className="text-xs text-text-soft">{attendanceCopy.fields.out_time}</dt>
              <dd className="text-sm font-medium text-text">{attendance.out_time}</dd>
            </div>
          )}
          {attendance.working_hours !== undefined && attendance.working_hours > 0 && (
            <div>
              <dt className="text-xs text-text-soft">{attendanceCopy.fields.working_hours}</dt>
              <dd className="text-sm font-medium text-text">{attendance.working_hours} ساعت</dd>
            </div>
          )}
          {attendance.leave_type && (
            <div>
              <dt className="text-xs text-text-soft">{attendanceCopy.fields.leave_type}</dt>
              <dd className="text-sm font-medium text-text">{attendance.leave_type}</dd>
            </div>
          )}
        </dl>
        {attendance.remarks && (
          <div className="mt-4 border-t border-border pt-4">
            <dt className="text-xs text-text-soft">{attendanceCopy.fields.remarks}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-text">{attendance.remarks}</dd>
          </div>
        )}
      </div>

      <div className="text-xs text-text-soft">
        <p>ایجاد: {attendance.creation ? formatJalaliDateTime(attendance.creation) : "—"}</p>
        <p>آخرین تغییر: {attendance.modified ? formatJalaliDateTime(attendance.modified) : "—"}</p>
      </div>
    </div>
  );
}
