"use server";

import { revalidatePath } from "next/cache";
import { updateMeeting } from "../adapters/frappe/update-meeting";
import { meetingFormSchema, type MeetingFormData } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type UpdateMeetingActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function updateMeetingAction(
  name: string,
  input: Partial<MeetingFormData>,
): Promise<UpdateMeetingActionResult> {
  try {
    const validated = meetingFormSchema.partial().parse(input);
    const raw = await updateMeeting(name, validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/meetings");
    revalidatePath(`/meetings/${name}`);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "بروزرسانی جلسه با خطا مواجه شد.") };
  }
}
