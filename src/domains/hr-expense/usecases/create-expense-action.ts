"use server";

import { revalidatePath } from "next/cache";
import { createExpense } from "../adapters/frappe/create-expense";
import { expenseCreateInputSchema, type ExpenseCreateInput } from "../model";
import { normalizeHrMutationError } from "@/domains/hr/hr-errors";

export type CreateExpenseActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createExpenseAction(
  input: ExpenseCreateInput
): Promise<CreateExpenseActionResult> {
  try {
    const validated = expenseCreateInputSchema.parse(input);
    const raw = await createExpense(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/hr/expense");
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: normalizeHrMutationError(error, "ثبت درخواست هزینه با خطا مواجه شد."),
    };
  }
}
