"use server";

import { revalidatePath } from "next/cache";
import { updateExpense } from "../adapters/frappe/update-expense";
import { expenseUpdateInputSchema, type ExpenseUpdateInput } from "../model";
import { normalizeHrMutationError } from "@/domains/hr/hr-errors";

export type UpdateExpenseActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function updateExpenseAction(
  name: string,
  input: ExpenseUpdateInput
): Promise<UpdateExpenseActionResult> {
  try {
    const validated = expenseUpdateInputSchema.parse(input);
    const raw = await updateExpense(name, validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/hr/expense");
    revalidatePath(`/hr/expense/${encodeURIComponent(name)}`);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: normalizeHrMutationError(error, "بروزرسانی درخواست هزینه با خطا مواجه شد."),
    };
  }
}
