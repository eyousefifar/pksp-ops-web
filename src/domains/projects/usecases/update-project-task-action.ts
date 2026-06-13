"use server";

import { revalidatePath } from "next/cache";
import { updateProjectTask } from "../adapters/frappe/update-project-task";
import { projectTaskUpdateInputSchema, type ProjectTaskUpdateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type UpdateProjectTaskActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function updateProjectTaskAction(
  name: string,
  input: ProjectTaskUpdateInput
): Promise<UpdateProjectTaskActionResult> {
  try {
    const validated = projectTaskUpdateInputSchema.parse(input);
    const raw = await updateProjectTask(name, validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/projects/tasks");
    revalidatePath(`/projects/tasks/${encodeURIComponent(name)}`);
    if (input.project) {
      revalidatePath(`/projects/${encodeURIComponent(input.project)}`);
    }
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "بروزرسانی وظیفه با خطا مواجه شد.") };
  }
}
