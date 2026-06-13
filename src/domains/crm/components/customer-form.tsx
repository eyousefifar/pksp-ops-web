"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { customerFormSchema, customerTypeSchema, type CustomerFormData } from "../model";
import { createCustomerAction } from "../usecases/create-customer-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { crmCopy } from "../copy";
import { getCustomerTypeLabel } from "../customer-type-label";

type CustomerFormProps = {
  linkOptions?: {
    customerGroups?: LinkFieldOption[];
    territories?: LinkFieldOption[];
    users?: LinkFieldOption[];
    currencies?: LinkFieldOption[];
  };
};

export function CustomerForm({ linkOptions = {} }: CustomerFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      customer_name: "",
      customer_type: "Company",
      customer_group: "Commercial",
      territory: "",
      account_manager: "",
      default_currency: "IRR",
      tax_id: "",
      mobile_no: "",
      email_id: "",
    },
  });

  async function onSubmit(data: CustomerFormData) {
    setServerError(null);
    const result = await createCustomerAction(data);
    if (result.success) {
      router.push(`/crm/customers/${encodeURIComponent(result.data.name)}`);
    } else {
      setServerError(result.error);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={crmCopy.customer.fields.customer_name}
        {...form.register("customer_name")}
        error={form.formState.errors.customer_name?.message}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={crmCopy.customer.fields.customer_type}
          options={customerTypeSchema.options.map((customerType) => ({
            value: customerType,
            label: getCustomerTypeLabel(customerType),
          }))}
          {...form.register("customer_type")}
        />
        <LinkFieldInput
          label={crmCopy.customer.fields.customer_group}
          options={linkOptions.customerGroups}
          {...form.register("customer_group")}
          error={form.formState.errors.customer_group?.message}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={crmCopy.customer.fields.territory}
          options={linkOptions.territories}
          {...form.register("territory")}
          error={form.formState.errors.territory?.message}
        />
        <LinkFieldInput
          label={crmCopy.customer.fields.account_manager}
          options={linkOptions.users}
          {...form.register("account_manager")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.customer.fields.email_id}
          {...form.register("email_id")}
          error={form.formState.errors.email_id?.message}
        />
        <Input
          label={crmCopy.customer.fields.mobile_no}
          {...form.register("mobile_no")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.customer.fields.tax_id}
          {...form.register("tax_id")}
        />
        <LinkFieldInput
          label={crmCopy.customer.fields.default_currency}
          options={linkOptions.currencies}
          {...form.register("default_currency")}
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
