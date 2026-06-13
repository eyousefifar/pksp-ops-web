"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leaveFormSchema, type LeaveFormData } from "../model";
import { createLeaveAction } from "../usecases/create-leave-action";
import { updateLeaveAction } from "../usecases/update-leave-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { hrCopy } from "../copy";

interface LeaveFormProps {
  initialData?: LeaveFormData & { name?: string };
}

export function LeaveForm({ initialData }: LeaveFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);
  const halfDayId = "leave-half-day";

  const form = useForm<LeaveFormData>({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: {
      employee: initialData?.employee ?? "",
      employee_name: initialData?.employee_name ?? "",
      leave_type: initialData?.leave_type ?? "Casual Leave",
      from_date: initialData?.from_date ?? "",
      to_date: initialData?.to_date ?? "",
      half_day: initialData?.half_day ?? false,
      total_leave_days: initialData?.total_leave_days ?? undefined,
      reason: initialData?.reason ?? "",
      status: initialData?.status ?? "Draft",
      leave_approver: initialData?.leave_approver ?? "",
    },
  });

  async function onSubmit(data: LeaveFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateLeaveAction(initialData.name, data);
      if (result.success) {
        router.push(`/hr/leave/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createLeaveAction(data);
      if (result.success) {
        router.push(`/hr/leave/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={hrCopy.leave.fields.employee}
        {...form.register("employee")}
        error={form.formState.errors.employee?.message}
      />
      <Input
        label={hrCopy.leave.fields.employee_name}
        {...form.register("employee_name")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={hrCopy.leave.fields.leave_type}
          options={["Casual Leave", "Sick Leave", "Annual Leave", "Unpaid Leave", "Other"].map((leaveType) => ({
            value: leaveType,
            label: hrCopy.leave.types[leaveType],
          }))}
          {...form.register("leave_type")}
        />
        <Select
          label={hrCopy.leave.fields.status}
          options={["Draft", "Open", "Approved", "Rejected", "Cancelled"].map((status) => ({
            value: status,
            label: hrCopy.leave.statuses[status],
          }))}
          {...form.register("status")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={hrCopy.leave.fields.from_date}
          type="date"
          {...form.register("from_date")}
          error={form.formState.errors.from_date?.message}
        />
        <Input
          label={hrCopy.leave.fields.to_date}
          type="date"
          {...form.register("to_date")}
          error={form.formState.errors.to_date?.message}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={hrCopy.leave.fields.total_leave_days}
          type="number"
          error={form.formState.errors.total_leave_days?.message}
          {...form.register("total_leave_days", {
            // QA-027: blank optional leave-day counts should not become NaN.
            setValueAs: (value) => (value === "" ? undefined : Number(value)),
          })}
        />
        <Input
          label={hrCopy.leave.fields.leave_approver}
          {...form.register("leave_approver")}
        />
      </div>
      <div className="flex items-center gap-2">
        <input id={halfDayId} type="checkbox" {...form.register("half_day")} className="h-4 w-4" />
        <label htmlFor={halfDayId} className="text-sm text-text">{hrCopy.leave.fields.half_day}</label>
      </div>
      <Textarea label={hrCopy.leave.fields.reason} rows={4} {...form.register("reason")} />
      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "در حال ثبت..." : isEdit ? "بروزرسانی" : "ثبت"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()} disabled={form.formState.isSubmitting}>
          لغو
        </Button>
      </div>
    </form>
  );
}
