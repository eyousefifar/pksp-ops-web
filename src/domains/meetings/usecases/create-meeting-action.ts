"use server";

import { revalidatePath } from "next/cache";
import { createMeeting } from "../adapters/frappe/create-meeting";
import { meetingCreateInputSchema, type MeetingCreateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type CreateMeetingActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createMeetingAction(input: MeetingCreateInput): Promise<CreateMeetingActionResult> {
  try {
    const validated = meetingCreateInputSchema.parse(input);
    const raw = await createMeeting(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/meetings");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "ثبت جلسه با خطا مواجه شد.") };
  }
}
