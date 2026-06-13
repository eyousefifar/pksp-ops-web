"use server";

import { revalidatePath } from "next/cache";
import { createAttendance } from "../adapters/frappe/create-attendance";
import { attendanceCreateInputSchema, type AttendanceCreateInput } from "../model";
import { normalizeHrMutationError } from "@/domains/hr/hr-errors";

export type CreateAttendanceActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createAttendanceAction(
  input: AttendanceCreateInput
): Promise<CreateAttendanceActionResult> {
  try {
    const validated = attendanceCreateInputSchema.parse(input);
    const raw = await createAttendance(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/hr/attendance");
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: normalizeHrMutationError(error, "ثبت حضور و غیاب با خطا مواجه شد."),
    };
  }
}
