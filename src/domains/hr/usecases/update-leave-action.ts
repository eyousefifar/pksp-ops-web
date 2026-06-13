"use server";

import { revalidatePath } from "next/cache";
import { updateLeave } from "../adapters/frappe/update-leave";
import { leaveFormSchema, type LeaveFormData } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type UpdateLeaveActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function updateLeaveAction(
  name: string,
  input: Partial<LeaveFormData>,
): Promise<UpdateLeaveActionResult> {
  try {
    const validated = leaveFormSchema.partial().parse(input);
    const raw = await updateLeave(name, validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/hr/leave");
    revalidatePath(`/hr/leave/${name}`);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "بروزرسانی درخواست مرخصی با خطا مواجه شد.") };
  }
}
