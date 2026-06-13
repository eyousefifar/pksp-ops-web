"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { communicationFormSchema, type CommunicationFormData, type CommunicationMedium } from "../model";
import { createCommunicationAction } from "../usecases/create-communication-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { crmCopy } from "../copy";

interface CommunicationFormProps {
  referenceDoctype: string;
  referenceName: string;
  onSuccess?: () => void;
}

const mediumOptions: CommunicationMedium[] = ["Phone", "Email", "Meeting", "Visit", "Chat", "SMS", "Other"];

export function CommunicationForm({ referenceDoctype, referenceName, onSuccess }: CommunicationFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const router = useRouter();

  const form = useForm<CommunicationFormData>({
    resolver: zodResolver(communicationFormSchema),
    defaultValues: {
      subject: "",
      communication_medium: "Phone",
      communication_type: "Communication",
      content: "",
      reference_doctype: referenceDoctype,
      reference_name: referenceName,
      phone_no: "",
    },
  });

  async function onSubmit(data: CommunicationFormData) {
    setServerError(null);
    const result = await createCommunicationAction(data);
    if (result.success) {
      form.reset();
      onSuccess?.();
      router.refresh();
    } else {
      setServerError(result.error);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 rounded-lg border border-border bg-surface p-4">
      <Input
        label={crmCopy.activity.fields.subject}
        {...form.register("subject")}
        error={form.formState.errors.subject?.message}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          label={crmCopy.activity.fields.communication_medium}
          options={mediumOptions.map((medium) => ({ value: medium, label: medium }))}
          {...form.register("communication_medium")}
        />
        <Input
          label={crmCopy.activity.fields.phone_no}
          {...form.register("phone_no")}
        />
      </div>
      <Textarea label={crmCopy.activity.fields.content} rows={3} {...form.register("content")} />
      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      <Button type="submit" variant="primary" size="sm" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "در حال ثبت..." : "ثبت فعالیت"}
      </Button>
    </form>
  );
}
