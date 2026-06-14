"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { letterFormSchema, type LetterFormData } from "../model";
import { createLetterAction } from "../usecases/create-letter-action";
import { updateLetterAction } from "../usecases/update-letter-action";
import { startLetterWorkflowAction } from "../workflow/usecases/runtime-actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { correspondenceCopy } from "../copy";

interface LetterFormProps {
  initialData?: LetterFormData & { name?: string };
  workflowTemplates?: Array<{ id: string; name: string }>;
  workflowUnavailableMessage?: string;
}

export function LetterForm({ initialData, workflowTemplates = [], workflowUnavailableMessage }: LetterFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);
  const [workflowTemplateId, setWorkflowTemplateId] = useState(workflowTemplates[0]?.id ?? "");

  const form = useForm<LetterFormData>({
    resolver: zodResolver(letterFormSchema),
    defaultValues: {
      title: initialData?.title ?? "",
      letter_type: initialData?.letter_type ?? "Incoming",
      subject: initialData?.subject ?? "",
      body: initialData?.body ?? "",
      sender: initialData?.sender ?? "",
      recipient: initialData?.recipient ?? "",
      status: initialData?.status ?? "Draft",
      priority: initialData?.priority ?? "Normal",
      project: initialData?.project ?? "",
      department: initialData?.department ?? "",
    },
  });
  const statusValue = useWatch({ control: form.control, name: "status" });

  async function onSubmit(data: LetterFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateLetterAction(initialData.name, data);
      if (result.success) {
        router.push(`/correspondence/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createLetterAction(data);
      if (result.success) {
        if (workflowTemplateId) {
          const workflowResult = await startLetterWorkflowAction({
            letterName: result.data.name,
            templateId: workflowTemplateId,
          });
          if (!workflowResult.success) {
            setServerError(workflowResult.messageFa);
            return;
          }
        }
        router.push(`/correspondence/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={correspondenceCopy.fields.title}
        {...form.register("title")}
        error={form.formState.errors.title?.message}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={correspondenceCopy.fields.letter_type}
          options={["Incoming", "Outgoing", "Internal"].map((letterType) => ({
            value: letterType,
            label: correspondenceCopy.letterTypes[letterType],
          }))}
          {...form.register("letter_type")}
        />
        <Select
          label={correspondenceCopy.fields.status}
          name="statusDisplay"
          disabled
          value={statusValue}
          options={["Draft", "Registered", "In Review", "Returned", "Approved", "Sent", "Archived", "Rejected", "Cancelled"].map(
            (status) => ({
              value: status,
              label: correspondenceCopy.statuses[status],
            }),
          )}
        />
        <input type="hidden" {...form.register("status")} />
      </div>
      {!isEdit ? (
        <div className="rounded-lg border border-border bg-surface-subtle p-3">
          <label htmlFor="workflowTemplateId" className="mb-1.5 block text-sm font-medium text-text">
            قالب workflow
          </label>
          {workflowTemplates.length > 0 ? (
            <select
              id="workflowTemplateId"
              value={workflowTemplateId}
              onChange={(event) => setWorkflowTemplateId(event.target.value)}
              className="h-10 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-text"
            >
              {workflowTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-text-muted">
              {workflowUnavailableMessage || "قالب workflow فعالی در دسترس نیست؛ نامه بدون workflow ساخته می‌شود."}
            </p>
          )}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={correspondenceCopy.fields.subject} {...form.register("subject")} />
        <Select
          label={correspondenceCopy.fields.priority}
          options={["Low", "Normal", "High", "Urgent"].map((priority) => ({
            value: priority,
            label: correspondenceCopy.priorities[priority],
          }))}
          {...form.register("priority")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={correspondenceCopy.fields.sender} {...form.register("sender")} />
        <Input label={correspondenceCopy.fields.recipient} {...form.register("recipient")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={correspondenceCopy.fields.project} {...form.register("project")} />
        <Input label={correspondenceCopy.fields.department} {...form.register("department")} />
      </div>
      <Textarea label={correspondenceCopy.fields.body} rows={6} {...form.register("body")} />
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
