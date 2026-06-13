import Link from "next/link";
import { notFound } from "next/navigation";
import { getLeaveDetail } from "../adapters/frappe/get-leave-detail";
import { leaveApplicationSchema } from "../model";
import { LeaveStatusBadge } from "../components/leave-status-badge";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { Edit, ArrowLeft, Calendar, User } from "lucide-react";
import { hrCopy } from "../copy";

interface LeaveDetailScreenProps {
  name: string;
}

export async function LeaveDetailScreen({ name }: LeaveDetailScreenProps) {
  let leave: ReturnType<typeof leaveApplicationSchema.parse> | null = null;

  try {
    const raw = await getLeaveDetail(name);
    leave = leaveApplicationSchema.parse(raw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="درخواست مرخصی" />;
  }

  if (!leave) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">
            {leave.employee_name || leave.employee}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <LeaveStatusBadge status={leave.status} />
            <span className="text-sm text-text-muted">{hrCopy.leave.types[leave.leave_type]}</span>
          </div>
        </div>
        <Link href={`/hr/leave/${encodeURIComponent(name)}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit size={14} className="ml-1" />
            ویرایش
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        <div className="flex items-center gap-2 text-sm">
          <User size={16} className="text-text-muted" />
          <span>{leave.employee_name || leave.employee}</span>
        </div>
        {leave.leave_approver && (
          <div className="flex items-center gap-2 text-sm">
            <User size={16} className="text-text-muted" />
            <span>تایید کننده: {leave.leave_approver}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm">
          <Calendar size={16} className="text-text-muted" />
          <span>از {leave.from_date} تا {leave.to_date}</span>
        </div>
        {leave.total_leave_days !== undefined && (
          <div className="text-sm">
            <span className="text-text-muted">تعداد روز:</span>{" "}
            <span>{leave.total_leave_days}</span>
          </div>
        )}
        {leave.half_day && (
          <div className="text-sm text-text-muted">نیم روز</div>
        )}
      </div>

      {leave.reason && (
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-2 text-sm font-medium">{hrCopy.leave.fields.reason}</h3>
          <p className="whitespace-pre-wrap text-sm text-text">{leave.reason}</p>
        </div>
      )}

      <Link href="/hr/leave" className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-text">
        <ArrowLeft size={16} />
        بازگشت به لیست مرخصی
      </Link>
    </div>
  );
}
