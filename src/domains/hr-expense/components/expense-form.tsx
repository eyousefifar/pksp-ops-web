"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { expenseFormSchema, type ExpenseFormData } from "../model";
import { createExpenseAction } from "../usecases/create-expense-action";
import { updateExpenseAction } from "../usecases/update-expense-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LinkFieldInput, type LinkFieldOption } from "@/components/ui/link-field-input";
import { expenseCopy } from "../copy";
import type { CurrentEmployeeSuggestion } from "@/domains/hr/employee";

interface ExpenseFormProps {
  initialData?: ExpenseFormData & { name?: string };
  employeeSuggestion?: CurrentEmployeeSuggestion | null;
  linkOptions?: {
    currencies?: LinkFieldOption[];
    projects?: LinkFieldOption[];
  };
}

export function ExpenseForm({ initialData, employeeSuggestion, linkOptions = {} }: ExpenseFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.name);
  const [serverError, setServerError] = useState<string | null>(null);
  const employeeHelpId = "expense-employee-help";
  const employeeErrorId = "expense-employee-error";
  const employeeDatalistId = "expense-employee-options";

  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      employee: initialData?.employee ?? employeeSuggestion?.name ?? "",
      expense_type: initialData?.expense_type ?? "Other",
      amount: initialData?.amount ?? 0,
      currency: initialData?.currency ?? "IRR",
      expense_date: initialData?.expense_date ?? "",
      description: initialData?.description ?? "",
      project: initialData?.project ?? "",
    },
  });

  async function onSubmit(data: ExpenseFormData) {
    setServerError(null);
    if (isEdit && initialData?.name) {
      const result = await updateExpenseAction(initialData.name, data);
      if (result.success) {
        router.push(`/hr/expense/${encodeURIComponent(initialData.name)}`);
        router.refresh();
      } else {
        setServerError(result.error);
      }
    } else {
      const result = await createExpenseAction(data);
      if (result.success) {
        router.push(`/hr/expense/${encodeURIComponent(result.data.name)}`);
      } else {
        setServerError(result.error);
      }
    }
  }

  const employeeFieldError = form.formState.errors.employee?.message;
  const employeeDescription = employeeFieldError
    ? `${employeeHelpId} ${employeeErrorId}`
    : employeeHelpId;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="expense-employee" className="mb-1.5 block text-sm font-medium text-text">
            {expenseCopy.fields.employee}
          </label>
          <input
            id="expense-employee"
            list={employeeSuggestion ? employeeDatalistId : undefined}
            aria-describedby={employeeDescription}
            aria-invalid={employeeFieldError ? "true" : undefined}
            {...form.register("employee")}
            className="h-10 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-text"
            placeholder="کد کارمند"
          />
          {employeeSuggestion && (
            <datalist id={employeeDatalistId}>
              <option
                value={employeeSuggestion.name}
                label={employeeSuggestion.employeeName ?? employeeSuggestion.name}
              />
            </datalist>
          )}
          <p id={employeeHelpId} className="mt-1 text-xs text-text-muted">
            {employeeSuggestion
              ? `کارمند ERPNext شما: ${employeeSuggestion.name}${employeeSuggestion.employeeName ? ` - ${employeeSuggestion.employeeName}` : ""}`
              : "برای ثبت، کد Employee معتبر در ERPNext لازم است."}
          </p>
          {employeeFieldError && (
            <p id={employeeErrorId} className="mt-1 text-sm text-danger">{employeeFieldError}</p>
          )}
        </div>
        <Select
          label={expenseCopy.fields.expense_type}
          options={["Travel", "Meals", "Accommodation", "Office Supplies", "Other"].map((type) => ({
            value: type,
            label: expenseCopy.types[type],
          }))}
          {...form.register("expense_type")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={expenseCopy.fields.amount}
          type="number"
          step="0.01"
          error={form.formState.errors.amount?.message}
          {...form.register("amount", { valueAsNumber: true })}
        />
        <LinkFieldInput
          label={expenseCopy.fields.currency}
          options={linkOptions.currencies}
          {...form.register("currency")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={expenseCopy.fields.expense_date}
          type="date"
          {...form.register("expense_date")}
        />
        <LinkFieldInput
          label={expenseCopy.fields.project}
          options={linkOptions.projects}
          {...form.register("project")}
        />
      </div>
      <Textarea
        label={expenseCopy.fields.description}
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
          {expenseCopy.actions.back}
        </Button>
      </div>
    </form>
  );
}
