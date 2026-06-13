"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskFormSchema, type TaskFormData } from "../model";
import { createTaskAction } from "../usecases/create-task-action";
import { updateTaskAction } from "../usecases/update-task-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { taskCopy } from "../copy";

interface TaskFormProps {
  initialData?: TaskFormData & { name?: string };
  linkOptions?: {
    users?: LinkFieldOption[];
    referenceNames?: Partial<Record<TaskReferenceType, LinkFieldOption[]>>;
  };
}

const taskReferenceTypes = ["Project", "Task", "Lead", "Opportunity", "Customer", "Contact", "Timesheet"] as const;
type TaskReferenceType = (typeof taskReferenceTypes)[number];
const referenceTypeOptions: LinkFieldOption[] = taskReferenceTypes.map((value) => ({ value }));

export function TaskForm({ initialData, linkOptions = {} }: TaskFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      description: initialData?.description ?? "",
      status: initialData?.status ?? "Open",
      priority: initialData?.priority ?? "Medium",
      date: initialData?.date ?? "",
      allocated_to: initialData?.allocated_to ?? "",
      reference_type: initialData?.reference_type ?? "",
      reference_name: initialData?.reference_name ?? "",
    },
  });
  const selectedReferenceType = useWatch({ control: form.control, name: "reference_type" });
  // QA-037: ERPNext ToDo reference names depend on the selected link doctype.
  const referenceNameOptions = isTaskReferenceType(selectedReferenceType)
    ? linkOptions.referenceNames?.[selectedReferenceType]
    : undefined;

  async function onSubmit(data: TaskFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateTaskAction(initialData.name, data);
      if (result.success) {
        router.push(`/tasks/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createTaskAction(data);
      if (result.success) {
        router.push(`/tasks/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Textarea
        label={taskCopy.fields.description}
        rows={4}
        error={form.formState.errors.description?.message}
        {...form.register("description")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={taskCopy.fields.status}
          options={["Open", "Closed", "Cancelled"].map((status) => ({
            value: status,
            label: taskCopy.statuses[status],
          }))}
          {...form.register("status")}
        />
        <Select
          label={taskCopy.fields.priority}
          options={["Low", "Medium", "High"].map((priority) => ({
            value: priority,
            label: taskCopy.priorities[priority],
          }))}
          {...form.register("priority")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={taskCopy.fields.date}
          type="date"
          {...form.register("date")}
        />
        <LinkFieldInput
          label={taskCopy.fields.allocated_to}
          options={linkOptions.users}
          {...form.register("allocated_to")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={taskCopy.fields.reference}
          options={referenceTypeOptions}
          {...form.register("reference_type")}
          placeholder="نوع مرجع"
        />
        <LinkFieldInput
          label={taskCopy.fields.reference_name}
          options={referenceNameOptions}
          {...form.register("reference_name")}
          placeholder="نام مرجع"
        />
      </div>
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

function isTaskReferenceType(value: string | undefined): value is TaskReferenceType {
  return taskReferenceTypes.includes(value as TaskReferenceType);
}
