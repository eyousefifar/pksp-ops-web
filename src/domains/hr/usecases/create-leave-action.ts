"use server";

import { revalidatePath } from "next/cache";
import { createLeave } from "../adapters/frappe/create-leave";
import { leaveCreateInputSchema, type LeaveCreateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type CreateLeaveActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createLeaveAction(input: LeaveCreateInput): Promise<CreateLeaveActionResult> {
  try {
    const validated = leaveCreateInputSchema.parse(input);
    const raw = await createLeave(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/hr/leave");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "ثبت درخواست مرخصی با خطا مواجه شد.") };
  }
}
