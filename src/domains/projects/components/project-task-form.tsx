"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { projectTaskFormSchema, type ProjectTaskFormData } from "../model";
import { createProjectTaskAction } from "../usecases/create-project-task-action";
import { updateProjectTaskAction } from "../usecases/update-project-task-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { projectsCopy } from "../copy";

interface ProjectTaskFormProps {
  initialData?: Partial<ProjectTaskFormData> & { name?: string };
  linkOptions?: {
    projects?: LinkFieldOption[];
    users?: LinkFieldOption[];
    companies?: LinkFieldOption[];
    departments?: LinkFieldOption[];
    parentTasks?: LinkFieldOption[];
    taskTypes?: LinkFieldOption[];
  };
}

export function ProjectTaskForm({ initialData, linkOptions = {} }: ProjectTaskFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ProjectTaskFormData>({
    resolver: zodResolver(projectTaskFormSchema),
    defaultValues: {
      subject: initialData?.subject ?? "",
      project: initialData?.project ?? "",
      status: initialData?.status ?? "Open",
      priority: initialData?.priority ?? "Medium",
      exp_start_date: initialData?.exp_start_date ?? "",
      exp_end_date: initialData?.exp_end_date ?? "",
      description: initialData?.description ?? "",
      completed_by: initialData?.completed_by ?? "",
      company: initialData?.company ?? "PKSP",
      department: initialData?.department ?? "",
      parent_task: initialData?.parent_task ?? "",
      type: initialData?.type ?? "",
    },
  });

  async function onSubmit(data: ProjectTaskFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateProjectTaskAction(initialData.name, data);
      if (result.success) {
        router.push(`/projects/tasks/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createProjectTaskAction(data);
      if (result.success) {
        router.push(`/projects/tasks/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={projectsCopy.task.fields.subject}
        error={form.formState.errors.subject?.message}
        {...form.register("subject")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={projectsCopy.task.fields.project}
          placeholder="نام پروژه"
          options={linkOptions.projects}
          error={form.formState.errors.project?.message}
          {...form.register("project")}
        />
        <Select
          label={projectsCopy.task.fields.status}
          options={["Open", "Working", "Pending Review", "Overdue", "Template", "Completed", "Cancelled"].map(
            (status) => ({
              value: status,
              label: projectsCopy.task.statuses[status],
            }),
          )}
          {...form.register("status")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={projectsCopy.task.fields.priority}
          options={["Low", "Medium", "High", "Urgent"].map((priority) => ({
            value: priority,
            label: projectsCopy.task.priorities[priority],
          }))}
          {...form.register("priority")}
        />
        <LinkFieldInput
          label={projectsCopy.task.fields.completed_by}
          options={linkOptions.users}
          {...form.register("completed_by")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={projectsCopy.task.fields.exp_start_date}
          type="datetime-local"
          {...form.register("exp_start_date")}
        />
        <Input
          label={projectsCopy.task.fields.exp_end_date}
          type="date"
          {...form.register("exp_end_date")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={projectsCopy.task.fields.company}
          options={linkOptions.companies}
          {...form.register("company")}
        />
        <LinkFieldInput
          label={projectsCopy.task.fields.department}
          options={linkOptions.departments}
          {...form.register("department")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={projectsCopy.task.fields.parent_task}
          options={linkOptions.parentTasks}
          {...form.register("parent_task")}
        />
        <LinkFieldInput
          label={projectsCopy.task.fields.type}
          options={linkOptions.taskTypes}
          {...form.register("type")}
        />
      </div>
      <Textarea
        label={projectsCopy.task.fields.description}
        rows={3}
        {...form.register("description")}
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
