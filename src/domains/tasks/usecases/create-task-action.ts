"use server";

import { revalidatePath } from "next/cache";
import { createTask } from "../adapters/frappe/create-task";
import { taskCreateInputSchema, type TaskCreateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type CreateTaskActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createTaskAction(input: TaskCreateInput): Promise<CreateTaskActionResult> {
  try {
    const validated = taskCreateInputSchema.parse(input);
    const raw = await createTask(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/tasks");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "ثبت وظیفه با خطا مواجه شد.") };
  }
}
