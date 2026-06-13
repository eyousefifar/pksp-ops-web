"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { meetingFormSchema, type MeetingFormData } from "../model";
import { createMeetingAction } from "../usecases/create-meeting-action";
import { updateMeetingAction } from "../usecases/update-meeting-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { meetingCopy } from "../copy";

interface MeetingFormProps {
  initialData?: MeetingFormData & { name?: string };
}

export function MeetingForm({ initialData }: MeetingFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);
  const allDayId = "meeting-all-day";

  const form = useForm<MeetingFormData>({
    resolver: zodResolver(meetingFormSchema),
    defaultValues: {
      subject: initialData?.subject ?? "",
      event_category: initialData?.event_category ?? "Meeting",
      event_type: initialData?.event_type ?? "Private",
      starts_on: initialData?.starts_on ?? "",
      ends_on: initialData?.ends_on ?? "",
      status: initialData?.status ?? "Open",
      location: initialData?.location ?? "",
      description: initialData?.description ?? "",
      all_day: initialData?.all_day ?? false,
    },
  });

  async function onSubmit(data: MeetingFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateMeetingAction(initialData.name, data);
      if (result.success) {
        router.push(`/meetings/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createMeetingAction(data);
      if (result.success) {
        router.push(`/meetings/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={meetingCopy.fields.subject}
        {...form.register("subject")}
        error={form.formState.errors.subject?.message}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={meetingCopy.fields.category}
          options={["Event", "Meeting", "Call", "Sent/Received Email", "Other"].map((category) => ({
            value: category,
            label: meetingCopy.categories[category] ?? category,
          }))}
          {...form.register("event_category")}
        />
        <Select
          label={meetingCopy.fields.type}
          options={["Private", "Public"].map((type) => ({
            value: type,
            label: meetingCopy.types[type] ?? type,
          }))}
          {...form.register("event_type")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={meetingCopy.fields.starts_on}
          type="datetime-local"
          {...form.register("starts_on")}
          error={form.formState.errors.starts_on?.message}
        />
        <Input
          label={meetingCopy.fields.ends_on}
          type="datetime-local"
          {...form.register("ends_on")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={meetingCopy.fields.location}
          {...form.register("location")}
        />
        <Select
          label={meetingCopy.fields.status}
          options={["Open", "Completed", "Closed", "Cancelled"].map((status) => ({
            value: status,
            label: meetingCopy.statuses[status],
          }))}
          {...form.register("status")}
        />
      </div>
      <Textarea label={meetingCopy.fields.description} rows={4} {...form.register("description")} />
      <div className="flex items-center gap-2">
        <input id={allDayId} type="checkbox" {...form.register("all_day")} className="h-4 w-4" />
        <label htmlFor={allDayId} className="text-sm text-text">{meetingCopy.fields.all_day}</label>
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
