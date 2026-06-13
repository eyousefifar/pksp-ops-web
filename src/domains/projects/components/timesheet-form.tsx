"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { type FieldErrors, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { timesheetFormSchema, type TimesheetFormData } from "../model";
import { createTimesheetAction } from "../usecases/create-timesheet-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { projectsCopy } from "../copy";
import { Plus, Trash2 } from "lucide-react";

interface TimesheetFormProps {
  initialData?: Partial<TimesheetFormData> & { name?: string };
  linkOptions?: {
    employees?: LinkFieldOption[];
    projects?: LinkFieldOption[];
    companies?: LinkFieldOption[];
    customers?: LinkFieldOption[];
    currencies?: LinkFieldOption[];
    activityTypes?: LinkFieldOption[];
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
      time_logs: initialData?.time_logs?.length
        ? initialData.time_logs
        : [buildDefaultTimeLog(initialData?.parent_project, linkOptions.activityTypes?.[0]?.value)],
    },
  });
  const timeLogs = useFieldArray({ control: form.control, name: "time_logs" });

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

  function onInvalid(errors: FieldErrors<TimesheetFormData>) {
    setServerError(firstErrorMessage(errors) ?? "لطفاً رکوردهای زمانی را کامل کنید.");
  }

  const submitForm = form.handleSubmit(onSubmit, onInvalid);

  return (
    <form onSubmit={submitForm} className="space-y-4">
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
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-text">{projectsCopy.timesheet.timeLogs.title}</h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => timeLogs.append(buildDefaultTimeLog(form.getValues("parent_project"), linkOptions.activityTypes?.[0]?.value))}
          >
            <Plus size={14} />
            {projectsCopy.timesheet.timeLogs.add}
          </Button>
        </div>
        <div className="grid gap-3">
          {timeLogs.fields.map((field, index) => {
            const rowErrors = form.formState.errors.time_logs?.[index];

            return (
              <div key={field.id} className="rounded-lg border border-border bg-surface p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-text">
                    {projectsCopy.timesheet.timeLogs.title} {index + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => timeLogs.remove(index)}
                    disabled={timeLogs.fields.length === 1}
                    aria-label={`${projectsCopy.timesheet.timeLogs.remove} ${index + 1}`}
                  >
                    <Trash2 size={14} />
                    {projectsCopy.timesheet.timeLogs.remove}
                  </Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <LinkFieldInput
                    label={projectsCopy.timesheet.timeLogs.activity_type}
                    options={linkOptions.activityTypes}
                    error={rowErrors?.activity_type?.message}
                    {...form.register(`time_logs.${index}.activity_type`)}
                  />
                  <LinkFieldInput
                    label={projectsCopy.timesheet.timeLogs.project}
                    options={linkOptions.projects}
                    {...form.register(`time_logs.${index}.project`)}
                  />
                  <Input
                    label={projectsCopy.timesheet.timeLogs.from_time}
                    type="datetime-local"
                    error={rowErrors?.from_time?.message}
                    {...form.register(`time_logs.${index}.from_time`)}
                  />
                  <Input
                    label={projectsCopy.timesheet.timeLogs.to_time}
                    type="datetime-local"
                    error={rowErrors?.to_time?.message}
                    {...form.register(`time_logs.${index}.to_time`)}
                  />
                  <Input
                    label={projectsCopy.timesheet.timeLogs.hours}
                    type="number"
                    min="0.01"
                    step="0.25"
                    error={rowErrors?.hours?.message}
                    {...form.register(`time_logs.${index}.hours`, {
                      setValueAs: (value) => (value === "" ? 0 : Number(value)),
                    })}
                  />
                  <label className="flex items-center gap-2 self-end rounded-md border border-border bg-surface-subtle px-3 py-2 text-sm font-medium text-text">
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      {...form.register(`time_logs.${index}.is_billable`)}
                    />
                    {projectsCopy.timesheet.timeLogs.is_billable}
                  </label>
                </div>
                <Textarea
                  className="mt-4"
                  label={projectsCopy.timesheet.timeLogs.description}
                  rows={3}
                  {...form.register(`time_logs.${index}.description`)}
                />
              </div>
            );
          })}
        </div>
      </section>
      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      <div className="flex gap-2">
        <Button type="button" variant="primary" onClick={submitForm} disabled={form.formState.isSubmitting}>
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

function buildDefaultTimeLog(parentProject?: string, activityType?: string) {
  return {
    activity_type: activityType ?? "",
    from_time: "",
    to_time: "",
    hours: 1,
    project: parentProject ?? "",
    description: "",
    is_billable: false,
  };
}

function firstErrorMessage(errors: FieldErrors<TimesheetFormData>): string | undefined {
  return findMessage(errors);
}

function findMessage(value: unknown): string | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  if ("message" in value && typeof value.message === "string") {
    return value.message;
  }

  for (const child of Object.values(value)) {
    const message = findMessage(child);
    if (message) {
      return message;
    }
  }

  return undefined;
}
