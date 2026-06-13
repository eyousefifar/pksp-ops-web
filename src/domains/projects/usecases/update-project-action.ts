"use server";

import { revalidatePath } from "next/cache";
import { updateProject } from "../adapters/frappe/update-project";
import { projectUpdateInputSchema, type ProjectUpdateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type UpdateProjectActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function updateProjectAction(
  name: string,
  input: ProjectUpdateInput
): Promise<UpdateProjectActionResult> {
  try {
    const validated = projectUpdateInputSchema.parse(input);
    const raw = await updateProject(name, validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/projects");
    revalidatePath(`/projects/${encodeURIComponent(name)}`);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "بروزرسانی پروژه با خطا مواجه شد.") };
  }
}
