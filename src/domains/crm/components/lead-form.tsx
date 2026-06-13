"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leadFormSchema, leadStatusSchema, type LeadFormData, type LeadStatus } from "../model";
import { createLeadAction } from "../usecases/create-lead-action";
import { updateLeadAction } from "../usecases/update-lead-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { crmCopy } from "../copy";

interface LeadFormProps {
  initialData?: Partial<LeadFormData> & { name?: string };
  linkOptions?: {
    territories?: LinkFieldOption[];
    utmSources?: LinkFieldOption[];
  };
}

const statusOptions: LeadStatus[] = [...leadStatusSchema.options];

export function LeadForm({ initialData, linkOptions = {} }: LeadFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const isEdit = Boolean(initialData?.name);

  const form = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      lead_name: initialData?.lead_name ?? "",
      company_name: initialData?.company_name ?? "",
      email_id: initialData?.email_id ?? "",
      phone: initialData?.phone ?? "",
      mobile_no: initialData?.mobile_no ?? "",
      utm_source: initialData?.utm_source ?? "",
      status: initialData?.status ?? "Open",
      territory: initialData?.territory ?? "",
      industry: initialData?.industry ?? "",
      website: initialData?.website ?? "",
      notes: initialData?.notes ?? "",
    },
  });

  async function onSubmit(data: LeadFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateLeadAction(initialData.name, data);
      if (result.success) {
        router.push(`/crm/leads/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createLeadAction(data);
      if (result.success) {
        router.push(`/crm/leads/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={crmCopy.lead.fields.lead_name}
        {...form.register("lead_name")}
        error={form.formState.errors.lead_name?.message}
      />
      <Input
        label={crmCopy.lead.fields.company_name}
        {...form.register("company_name")}
        error={form.formState.errors.company_name?.message}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.lead.fields.email_id}
          {...form.register("email_id")}
          error={form.formState.errors.email_id?.message}
        />
        <Input
          label={crmCopy.lead.fields.phone}
          {...form.register("phone")}
          error={form.formState.errors.phone?.message}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.lead.fields.mobile_no}
          {...form.register("mobile_no")}
          error={form.formState.errors.mobile_no?.message}
        />
        <LinkFieldInput
          label={crmCopy.lead.fields.utm_source}
          options={linkOptions.utmSources}
          {...form.register("utm_source")}
          error={form.formState.errors.utm_source?.message}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={crmCopy.lead.fields.status}
          options={statusOptions.map((status) => ({
            value: status,
            label: crmCopy.lead.statuses[status],
          }))}
          {...form.register("status")}
        />
        <LinkFieldInput
          label={crmCopy.lead.fields.territory}
          options={linkOptions.territories}
          {...form.register("territory")}
          error={form.formState.errors.territory?.message}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.lead.fields.industry}
          {...form.register("industry")}
          error={form.formState.errors.industry?.message}
        />
        <Input
          label={crmCopy.lead.fields.website}
          {...form.register("website")}
          error={form.formState.errors.website?.message}
        />
      </div>
      <Textarea label={crmCopy.lead.fields.notes} rows={4} {...form.register("notes")} />
      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "در حال ثبت..." : isEdit ? "ذخیره" : "ثبت"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()} disabled={form.formState.isSubmitting}>
          لغو
        </Button>
      </div>
    </form>
  );
}
