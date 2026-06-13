import { notFound } from "next/navigation";
import { getTimesheetDetail } from "../adapters/frappe/get-timesheet-detail";
import { timesheetResponseSchema, type Timesheet } from "../model";
import { TimesheetStatusBadge } from "../components/timesheet-status-badge";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { projectsCopy } from "../copy";
import { formatJalaliDate, formatJalaliDateTime } from "@/lib/jalali/format";

interface TimesheetDetailScreenProps {
  name: string;
}

export async function TimesheetDetailScreen({ name }: TimesheetDetailScreenProps) {
  let timesheet: Timesheet | null = null;

  try {
    const raw = await getTimesheetDetail(name);
    const parsed = timesheetResponseSchema.parse(raw);
    timesheet = parsed.data;
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="برگه زمان" />;
  }

  if (!timesheet) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-text">{timesheet.name}</h1>
            <TimesheetStatusBadge status={timesheet.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">
            {timesheet.employee_name || timesheet.employee}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-surface p-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-text-soft">{projectsCopy.timesheet.fields.status}</dt>
            <dd className="text-sm font-medium text-text">
              {projectsCopy.timesheet.statuses[timesheet.status] ?? timesheet.status}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{projectsCopy.timesheet.fields.employee}</dt>
            <dd className="text-sm font-medium text-text">
              {timesheet.employee_name || timesheet.employee}
            </dd>
          </div>
          {timesheet.total_hours !== undefined && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.timesheet.fields.total_hours}</dt>
              <dd className="text-sm font-medium text-text">{timesheet.total_hours} ساعت</dd>
            </div>
          )}
          {timesheet.total_billable_hours !== undefined && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.timesheet.fields.total_billable_hours}</dt>
              <dd className="text-sm font-medium text-text">{timesheet.total_billable_hours} ساعت</dd>
            </div>
          )}
          {timesheet.total_billable_amount !== undefined && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.timesheet.fields.total_billable_amount}</dt>
              <dd className="text-sm font-medium text-text">
                {new Intl.NumberFormat("fa-IR").format(timesheet.total_billable_amount)}{" "}
                {timesheet.currency}
              </dd>
            </div>
          )}
          {timesheet.start_date && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.timesheet.fields.start_date}</dt>
              <dd className="text-sm font-medium text-text">
                {formatJalaliDate(timesheet.start_date)}
              </dd>
            </div>
          )}
          {timesheet.parent_project && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.timesheet.fields.parent_project}</dt>
              <dd className="text-sm font-medium text-text">{timesheet.parent_project}</dd>
            </div>
          )}
          {timesheet.customer && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.timesheet.fields.customer}</dt>
              <dd className="text-sm font-medium text-text">{timesheet.customer}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Time Logs */}
      {timesheet.time_logs && timesheet.time_logs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold">{projectsCopy.timesheet.timeLogs.title}</h2>
          <div className="grid gap-3">
            {timesheet.time_logs.map((log, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-text">
                      {log.activity_type}
                    </p>
                    {log.project && (
                      <p className="text-xs text-text-soft">{log.project}</p>
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-text">{log.hours} ساعت</p>
                    {log.billing_amount !== undefined && log.billing_amount > 0 && (
                      <p className="text-xs text-text-soft">
                        {new Intl.NumberFormat("fa-IR").format(log.billing_amount)}
                      </p>
                    )}
                  </div>
                </div>
                {log.description && (
                  <p className="mt-2 text-xs text-text-soft">{log.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="text-xs text-text-soft">
        <p>ایجاد: {timesheet.creation ? formatJalaliDateTime(timesheet.creation) : "—"}</p>
        <p>آخرین تغییر: {timesheet.modified ? formatJalaliDateTime(timesheet.modified) : "—"}</p>
      </div>
    </div>
  );
}
