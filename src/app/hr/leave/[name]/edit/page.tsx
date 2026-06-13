import { LeaveForm } from "@/domains/hr/components/leave-form";
import { getLeaveDetail } from "@/domains/hr/adapters/frappe/get-leave-detail";
import { leaveApplicationSchema } from "@/domains/hr/model";
import { notFound } from "next/navigation";
import { hrCopy } from "@/domains/hr/copy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function LeaveEditPage({ params }: PageProps) {
  const { name } = await params;
  let leave: ReturnType<typeof leaveApplicationSchema.parse> | null = null;

  try {
    const raw = await getLeaveDetail(decodeURIComponent(name));
    leave = leaveApplicationSchema.parse(raw);
  } catch {
    notFound();
  }

  if (!leave) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{hrCopy.leave.edit}</h1>
      <LeaveForm
        initialData={{
          employee: leave.employee,
          employee_name: leave.employee_name ?? "",
          leave_type: leave.leave_type,
          from_date: leave.from_date,
          to_date: leave.to_date,
          half_day: leave.half_day ?? false,
          total_leave_days: leave.total_leave_days,
          reason: leave.reason ?? "",
          status: leave.status,
          leave_approver: leave.leave_approver ?? "",
          name: leave.name,
        }}
      />
    </div>
  );
}
