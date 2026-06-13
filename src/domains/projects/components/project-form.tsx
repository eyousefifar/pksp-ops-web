"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { projectFormSchema, projectPriorityValues, type ProjectFormData } from "../model";
import { createProjectAction } from "../usecases/create-project-action";
import { updateProjectAction } from "../usecases/update-project-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { projectsCopy } from "../copy";

interface ProjectFormProps {
  initialData?: ProjectFormData & { name?: string };
  linkOptions?: {
    projectTypes?: LinkFieldOption[];
    companies?: LinkFieldOption[];
    departments?: LinkFieldOption[];
    customers?: LinkFieldOption[];
  };
}

export function ProjectForm({ initialData, linkOptions = {} }: ProjectFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ProjectFormData>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      project_name: initialData?.project_name ?? "",
      status: initialData?.status ?? "Open",
      project_type: initialData?.project_type ?? "",
      expected_start_date: initialData?.expected_start_date ?? "",
      expected_end_date: initialData?.expected_end_date ?? "",
      estimated_costing: initialData?.estimated_costing ?? undefined,
      company: initialData?.company ?? "PKSP",
      department: initialData?.department ?? "",
      customer: initialData?.customer ?? "",
      priority: initialData?.priority ?? "Medium",
      notes: initialData?.notes ?? "",
    },
  });

  async function onSubmit(data: ProjectFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateProjectAction(initialData.name, data);
      if (result.success) {
        router.push(`/projects/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createProjectAction(data);
      if (result.success) {
        router.push(`/projects/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={projectsCopy.project.fields.project_name}
        error={form.formState.errors.project_name?.message}
        {...form.register("project_name")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={projectsCopy.project.fields.status}
          options={["Open", "Completed", "Cancelled"].map((status) => ({
            value: status,
            label: projectsCopy.project.statuses[status],
          }))}
          {...form.register("status")}
        />
        <LinkFieldInput
          label={projectsCopy.project.fields.project_type}
          options={linkOptions.projectTypes}
          {...form.register("project_type")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={projectsCopy.project.fields.expected_start_date}
          type="date"
          {...form.register("expected_start_date")}
        />
        <Input
          label={projectsCopy.project.fields.expected_end_date}
          type="date"
          {...form.register("expected_end_date")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={projectsCopy.project.fields.estimated_costing}
          type="number"
          step="0.01"
          error={form.formState.errors.estimated_costing?.message}
          {...form.register("estimated_costing", {
            // QA-024: the cost field is optional, so a blank number input must
            // submit as undefined instead of React Hook Form's NaN.
            setValueAs: (value) => (value === "" ? undefined : Number(value)),
          })}
        />
        <LinkFieldInput
          label={projectsCopy.project.fields.company}
          options={linkOptions.companies}
          error={form.formState.errors.company?.message}
          {...form.register("company")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={projectsCopy.project.fields.department}
          options={linkOptions.departments}
          {...form.register("department")}
        />
        <LinkFieldInput
          label={projectsCopy.project.fields.customer}
          options={linkOptions.customers}
          {...form.register("customer")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={projectsCopy.project.fields.priority}
          options={projectPriorityValues.map((priority) => ({
            value: priority,
            label: projectsCopy.project.priorities[priority],
          }))}
          {...form.register("priority")}
        />
        <Input
          label={projectsCopy.project.fields.notes}
          {...form.register("notes")}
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
          {projectsCopy.actions.back}
        </Button>
      </div>
    </form>
  );
}
