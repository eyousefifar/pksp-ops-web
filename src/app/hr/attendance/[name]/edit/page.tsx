import { AttendanceForm } from "@/domains/hr-attendance/components/attendance-form";
import { getAttendanceDetail } from "@/domains/hr-attendance/adapters/frappe/get-attendance-detail";
import { attendanceSchema } from "@/domains/hr-attendance/model";
import { notFound } from "next/navigation";
import { attendanceCopy } from "@/domains/hr-attendance/copy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function AttendanceEditPage({ params }: PageProps) {
  const { name } = await params;
  let attendance = null;

  try {
    const raw = await getAttendanceDetail(decodeURIComponent(name));
    attendance = attendanceSchema.parse((raw as { data: unknown }).data);
  } catch {
    notFound();
  }

  if (!attendance) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{attendanceCopy.edit}</h1>
      <AttendanceForm
        initialData={{
          name: attendance.name,
          employee: attendance.employee,
          attendance_date: attendance.attendance_date,
          status: attendance.status,
          shift: attendance.shift || "",
          in_time: attendance.in_time || "",
          out_time: attendance.out_time || "",
          working_hours: attendance.working_hours,
          leave_type: attendance.leave_type || "",
          remarks: attendance.remarks || "",
        }}
      />
    </div>
  );
}
