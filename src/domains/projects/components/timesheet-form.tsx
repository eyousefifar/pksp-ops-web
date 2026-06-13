"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { timesheetFormSchema, type TimesheetFormData } from "../model";
import { createTimesheetAction } from "../usecases/create-timesheet-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { projectsCopy } from "../copy";

interface TimesheetFormProps {
  initialData?: Partial<TimesheetFormData> & { name?: string };
  linkOptions?: {
    employees?: LinkFieldOption[];
    projects?: LinkFieldOption[];
    companies?: LinkFieldOption[];
    customers?: LinkFieldOption[];
    currencies?: LinkFieldOption[];
  };
}

export function TimesheetForm({ initialData, linkOptions = {} }: TimesheetFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<TimesheetFormData>({
    resolver: zodResolver(timesheetFormSchema),
    defaultValues: {
      employee: initialData?.employee ?? "",
      status: initialData?.status ?? "Draft",
      start_date: initialData?.start_date ?? "",
      parent_project: initialData?.parent_project ?? "",
      company: initialData?.company ?? "PKSP",
      customer: initialData?.customer ?? "",
      currency: initialData?.currency ?? "IRR",
    },
  });

  async function onSubmit(data: TimesheetFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      // Timesheet update not implemented for MVP
      router.push(`/projects/timesheets/${encodeURIComponent(initialData.name)}`);
    } else {
      const result = await createTimesheetAction(data);
      if (result.success) {
        router.push(`/projects/timesheets/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={projectsCopy.timesheet.fields.employee}
          placeholder="کد کارمند"
          options={linkOptions.employees}
          error={form.formState.errors.employee?.message}
          {...form.register("employee")}
        />
        <Select
          label={projectsCopy.timesheet.fields.status}
          options={["Draft", "Submitted", "Partially Billed", "Billed", "Payslip", "Completed", "Cancelled"].map(
            (status) => ({
              value: status,
              label: projectsCopy.timesheet.statuses[status],
            }),
          )}
          {...form.register("status")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={projectsCopy.timesheet.fields.start_date}
          type="date"
          {...form.register("start_date")}
        />
        <LinkFieldInput
          label={projectsCopy.timesheet.fields.parent_project}
          options={linkOptions.projects}
          {...form.register("parent_project")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={projectsCopy.timesheet.fields.company}
          options={linkOptions.companies}
          {...form.register("company")}
        />
        <LinkFieldInput
          label={projectsCopy.timesheet.fields.customer}
          options={linkOptions.customers}
          {...form.register("customer")}
        />
      </div>
      <LinkFieldInput
        label={projectsCopy.timesheet.fields.currency}
        options={linkOptions.currencies}
        {...form.register("currency")}
      />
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
          {projectsCopy.actions.back}
        </Button>
      </div>
    </form>
  );
}
