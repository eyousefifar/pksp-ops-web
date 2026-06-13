import { z } from "zod";

export const expenseStatusSchema = z.enum([
  "Draft",
  "Submitted",
  "Approved",
  "Rejected",
  "Cancelled",
]);

export const expenseTypeSchema = z.enum([
  "Travel",
  "Meals",
  "Accommodation",
  "Office Supplies",
  "Other",
]);

const ns = z.string().nullable().transform((v) => v ?? "").optional();

export const expenseClaimSchema = z.object({
  name: z.string(),
  employee: z.string().min(1),
  employee_name: ns,
  expense_type: expenseTypeSchema,
  amount: z.number().min(0),
  currency: ns,
  expense_date: z.string(),
  description: ns,
  status: expenseStatusSchema,
  approver: ns,
  project: ns,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type ExpenseClaim = z.infer<typeof expenseClaimSchema>;

export const expenseListResponseSchema = z.object({
  data: z.array(expenseClaimSchema),
});

export const expenseResponseSchema = z.object({
  data: expenseClaimSchema,
});

export const expenseFormSchema = z.object({
  employee: z.string().min(1, "نام کارمند الزامی است"),
  expense_type: expenseTypeSchema,
  amount: z.number().min(0.01, "مبلغ باید بزرگتر از صفر باشد"),
  currency: z.string().optional(),
  expense_date: z.string().min(1, "تاریخ هزینه الزامی است"),
  description: z.string().optional(),
  project: z.string().optional(),
});

export type ExpenseFormData = z.infer<typeof expenseFormSchema>;
export const expenseCreateInputSchema = expenseFormSchema;
export type ExpenseCreateInput = z.infer<typeof expenseCreateInputSchema>;
export const expenseUpdateInputSchema = expenseFormSchema.partial();
export type ExpenseUpdateInput = z.infer<typeof expenseUpdateInputSchema>;
