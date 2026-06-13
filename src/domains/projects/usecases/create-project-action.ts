"use server";

import { revalidatePath } from "next/cache";
import { createProject } from "../adapters/frappe/create-project";
import { projectCreateInputSchema, type ProjectCreateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type CreateProjectActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createProjectAction(
  input: ProjectCreateInput
): Promise<CreateProjectActionResult> {
  try {
    const validated = projectCreateInputSchema.parse(input);
    const raw = await createProject(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/projects");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "ثبت پروژه با خطا مواجه شد.") };
  }
}
