"use server";

import { revalidatePath } from "next/cache";
import { createTimesheet } from "../adapters/frappe/create-timesheet";
import { timesheetCreateInputSchema, type TimesheetCreateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type CreateTimesheetActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createTimesheetAction(
  input: TimesheetCreateInput
): Promise<CreateTimesheetActionResult> {
  try {
    const validated = timesheetCreateInputSchema.parse(input);
    const raw = await createTimesheet(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/projects/timesheets");
    if (input.parent_project) {
      revalidatePath(`/projects/${encodeURIComponent(input.parent_project)}`);
    }
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "ثبت برگه زمان با خطا مواجه شد.") };
  }
}
