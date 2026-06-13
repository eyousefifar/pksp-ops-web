"use server";

import { revalidatePath } from "next/cache";
import { updateTask } from "../adapters/frappe/update-task";
import { taskFormSchema, type TaskFormData } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type UpdateTaskActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function updateTaskAction(
  name: string,
  input: Partial<TaskFormData>,
): Promise<UpdateTaskActionResult> {
  try {
    const validated = taskFormSchema.partial().parse(input);
    const raw = await updateTask(name, validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/tasks");
    revalidatePath(`/tasks/${name}`);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "بروزرسانی وظیفه با خطا مواجه شد.") };
  }
}
