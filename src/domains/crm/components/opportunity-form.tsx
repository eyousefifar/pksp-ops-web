"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { opportunityFormSchema, type OpportunityFormData } from "../model";
import { createOpportunityAction } from "../usecases/create-opportunity-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { crmCopy } from "../copy";

interface OpportunityFormProps {
  partyName?: string;
  opportunityFrom?: "Lead" | "Customer";
  linkOptions?: {
    parties?: LinkFieldOption[];
    opportunityTypes?: LinkFieldOption[];
    salesStages?: LinkFieldOption[];
    currencies?: LinkFieldOption[];
    utmSources?: LinkFieldOption[];
  };
}

export function OpportunityForm({ partyName, opportunityFrom = "Lead", linkOptions = {} }: OpportunityFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<OpportunityFormData>({
    resolver: zodResolver(opportunityFormSchema),
    defaultValues: {
      opportunity_from: opportunityFrom,
      party_name: partyName ?? "",
      opportunity_type: "Sales",
      sales_stage: "Prospecting",
      status: "Open",
      expected_closing: "",
      probability: 20,
      opportunity_amount: 0,
      currency: "IRR",
      utm_source: "",
      company: "",
    },
  });

  async function onSubmit(data: OpportunityFormData) {
    setServerError(null);
    const result = await createOpportunityAction(data);
    if (result.success) {
      router.push(`/crm/opportunities/${encodeURIComponent(result.data.name)}`);
    } else {
      setServerError(result.error);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...form.register("opportunity_from")} />
      <input type="hidden" {...form.register("company")} />
      <LinkFieldInput
        label={crmCopy.opportunity.fields.party_name}
        options={linkOptions.parties}
        {...form.register("party_name")}
        error={form.formState.errors.party_name?.message}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkFieldInput
          label={crmCopy.opportunity.fields.opportunity_type}
          options={linkOptions.opportunityTypes}
          {...form.register("opportunity_type")}
        />
        <LinkFieldInput
          label={crmCopy.opportunity.fields.sales_stage}
          options={linkOptions.salesStages}
          {...form.register("sales_stage")}
        />
      </div>
      <Select
        label={crmCopy.opportunity.fields.status}
        options={["Open", "Quotation", "Converted", "Lost", "Replied", "Closed"].map((status) => ({
          value: status,
          label: crmCopy.opportunity.statuses[status],
        }))}
        {...form.register("status")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.opportunity.fields.expected_closing}
          type="date"
          {...form.register("expected_closing")}
        />
        <Input
          label={crmCopy.opportunity.fields.probability}
          type="number"
          min={0}
          max={100}
          {...form.register("probability", { valueAsNumber: true, setValueAs: (v) => (v === "" ? undefined : Number(v)) })}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={crmCopy.opportunity.fields.opportunity_amount}
          type="number"
          {...form.register("opportunity_amount", { valueAsNumber: true, setValueAs: (v) => (v === "" ? undefined : Number(v)) })}
        />
        <LinkFieldInput
          label={crmCopy.opportunity.fields.currency}
          options={linkOptions.currencies}
          {...form.register("currency")}
        />
      </div>
      <LinkFieldInput
        label={crmCopy.opportunity.fields.utm_source}
        options={linkOptions.utmSources}
        {...form.register("utm_source")}
      />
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
