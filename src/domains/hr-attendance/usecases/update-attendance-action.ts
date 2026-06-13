"use server";

import { revalidatePath } from "next/cache";
import { updateAttendance } from "../adapters/frappe/update-attendance";
import { attendanceUpdateInputSchema, type AttendanceUpdateInput } from "../model";
import { normalizeHrMutationError } from "@/domains/hr/hr-errors";

export type UpdateAttendanceActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function updateAttendanceAction(
  name: string,
  input: AttendanceUpdateInput
): Promise<UpdateAttendanceActionResult> {
  try {
    const validated = attendanceUpdateInputSchema.parse(input);
    const raw = await updateAttendance(name, validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/hr/attendance");
    revalidatePath(`/hr/attendance/${encodeURIComponent(name)}`);
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: normalizeHrMutationError(error, "بروزرسانی حضور و غیاب با خطا مواجه شد."),
    };
  }
}
