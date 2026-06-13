"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { letterFormSchema, type LetterFormData } from "../model";
import { createLetterAction } from "../usecases/create-letter-action";
import { updateLetterAction } from "../usecases/update-letter-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { correspondenceCopy } from "../copy";

interface LetterFormProps {
  initialData?: LetterFormData & { name?: string };
}

export function LetterForm({ initialData }: LetterFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);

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
          options={["Draft", "Registered", "In Review", "Returned", "Approved", "Sent", "Archived", "Rejected", "Cancelled"].map(
            (status) => ({
              value: status,
              label: correspondenceCopy.statuses[status],
            }),
          )}
          {...form.register("status")}
        />
      </div>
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
