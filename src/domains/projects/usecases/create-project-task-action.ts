"use server";

import { revalidatePath } from "next/cache";
import { createProjectTask } from "../adapters/frappe/create-project-task";
import { projectTaskCreateInputSchema, type ProjectTaskCreateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type CreateProjectTaskActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createProjectTaskAction(
  input: ProjectTaskCreateInput
): Promise<CreateProjectTaskActionResult> {
  try {
    const validated = projectTaskCreateInputSchema.parse(input);
    const raw = await createProjectTask(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/projects/tasks");
    if (input.project) {
      revalidatePath(`/projects/${encodeURIComponent(input.project)}`);
    }
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "ثبت وظیفه با خطا مواجه شد.") };
  }
}
