"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { attendanceFormSchema, type AttendanceFormData } from "../model";
import { createAttendanceAction } from "../usecases/create-attendance-action";
import { updateAttendanceAction } from "../usecases/update-attendance-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { attendanceCopy } from "../copy";
import type { CurrentEmployeeSuggestion } from "@/domains/hr/employee";

interface AttendanceFormProps {
  initialData?: AttendanceFormData & { name?: string };
  employeeSuggestion?: CurrentEmployeeSuggestion | null;
}

export function AttendanceForm({ initialData, employeeSuggestion }: AttendanceFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);
  const employeeHelpId = "attendance-employee-help";
  const employeeErrorId = "attendance-employee-error";
  const employeeDatalistId = "attendance-employee-options";

  const form = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceFormSchema),
    defaultValues: {
      employee: initialData?.employee ?? employeeSuggestion?.name ?? "",
      attendance_date: initialData?.attendance_date ?? "",
      status: initialData?.status ?? "Present",
      shift: initialData?.shift ?? "",
      in_time: initialData?.in_time ?? "",
      out_time: initialData?.out_time ?? "",
      working_hours: initialData?.working_hours ?? undefined,
      leave_type: initialData?.leave_type ?? "",
      remarks: initialData?.remarks ?? "",
    },
  });

  async function onSubmit(data: AttendanceFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateAttendanceAction(initialData.name, data);
      if (result.success) {
        router.push(`/hr/attendance/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createAttendanceAction(data);
      if (result.success) {
        router.push(`/hr/attendance/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  const employeeFieldError = form.formState.errors.employee?.message;
  const employeeDescription = employeeFieldError
    ? `${employeeHelpId} ${employeeErrorId}`
    : employeeHelpId;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="attendance-employee" className="mb-1.5 block text-sm font-medium text-text">
            {attendanceCopy.fields.employee}
          </label>
          <input
            id="attendance-employee"
            list={employeeSuggestion ? employeeDatalistId : undefined}
            aria-describedby={employeeDescription}
            aria-invalid={employeeFieldError ? "true" : undefined}
            {...form.register("employee")}
            className="h-10 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-text"
            placeholder="کد کارمند"
          />
          {employeeSuggestion && (
            <datalist id={employeeDatalistId}>
              <option
                value={employeeSuggestion.name}
                label={employeeSuggestion.employeeName ?? employeeSuggestion.name}
              />
            </datalist>
          )}
          <p id={employeeHelpId} className="mt-1 text-xs text-text-muted">
            {employeeSuggestion
              ? `کارمند ERPNext شما: ${employeeSuggestion.name}${employeeSuggestion.employeeName ? ` - ${employeeSuggestion.employeeName}` : ""}`
              : "برای ثبت، کد Employee معتبر در ERPNext لازم است."}
          </p>
          {employeeFieldError && (
            <p id={employeeErrorId} className="mt-1 text-sm text-danger">{employeeFieldError}</p>
          )}
        </div>
        <Select
          label={attendanceCopy.fields.status}
          options={["Present", "Absent", "On Leave", "Half Day", "Work From Home"].map((status) => ({
            value: status,
            label: attendanceCopy.statuses[status],
          }))}
          {...form.register("status")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={attendanceCopy.fields.attendance_date}
          type="date"
          {...form.register("attendance_date")}
        />
        <Input
          label={attendanceCopy.fields.shift}
          {...form.register("shift")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label={attendanceCopy.fields.in_time}
          type="time"
          {...form.register("in_time")}
        />
        <Input
          label={attendanceCopy.fields.out_time}
          type="time"
          {...form.register("out_time")}
        />
        <Input
          label={attendanceCopy.fields.working_hours}
          type="number"
          step="0.1"
          error={form.formState.errors.working_hours?.message}
          {...form.register("working_hours", {
            // QA-025: blank optional hours should not become NaN and block submit.
            setValueAs: (value) => (value === "" ? undefined : Number(value)),
          })}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={attendanceCopy.fields.leave_type}
          {...form.register("leave_type")}
        />
        <Input
          label={attendanceCopy.fields.remarks}
          {...form.register("remarks")}
        />
      </div>
      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting
            ? "در حال ثبت..."
            : isEdit
              ? "بروزرسانی"
              : "ثبت"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={form.formState.isSubmitting}
        >
          {attendanceCopy.actions.back}
        </Button>
      </div>
    </form>
  );
}
