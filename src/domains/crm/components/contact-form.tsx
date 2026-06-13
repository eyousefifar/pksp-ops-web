"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema, type ContactFormData } from "../model";
import { createContactAction } from "../usecases/create-contact-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { crmCopy } from "../copy";

interface ContactFormProps {
  linkDoctype?: string;
  linkName?: string;
}

export function ContactForm({ linkDoctype, linkName }: ContactFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const linkedCustomerName = linkDoctype === "Customer" ? linkName ?? "" : "";

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      salutation: "",
      designation: "",
      email_id: "",
      phone: "",
      mobile_no: "",
      // QA-018: Customer-created contacts need the visible company field as well as the Dynamic Link row.
      company_name: linkedCustomerName,
      links: linkDoctype && linkName ? [{ link_doctype: linkDoctype, link_name: linkName }] : [],
    },
  });

  async function onSubmit(data: ContactFormData) {
    setServerError(null);
    const result = await createContactAction(data);
    if (result.success) {
      router.push(`/crm/contacts/${encodeURIComponent(result.data.name)}`);
    } else {
      setServerError(result.error);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.contact.fields.first_name}
          {...form.register("first_name")}
          error={form.formState.errors.first_name?.message}
        />
        <Input
          label={crmCopy.contact.fields.last_name}
          {...form.register("last_name")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.contact.fields.salutation}
          {...form.register("salutation")}
        />
        <Input
          label={crmCopy.contact.fields.designation}
          {...form.register("designation")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.contact.fields.email_id}
          {...form.register("email_id")}
          error={form.formState.errors.email_id?.message}
        />
        <Input
          label={crmCopy.contact.fields.company_name}
          {...form.register("company_name")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.contact.fields.phone}
          {...form.register("phone")}
        />
        <Input
          label={crmCopy.contact.fields.mobile_no}
          {...form.register("mobile_no")}
        />
      </div>
      {serverError && <p className="text-sm text-danger">{serverError}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "در حال ثبت..." : "ثبت"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()} disabled={form.formState.isSubmitting}>
          لغو
        </Button>
      </div>
    </form>
  );
}
