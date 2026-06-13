"use server";

import { revalidatePath } from "next/cache";
import { updateLetter } from "../adapters/frappe/update-letter";
import { letterFormSchema, type LetterFormData } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type UpdateLetterActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function updateLetterAction(
  name: string,
  input: Partial<LetterFormData>,
): Promise<UpdateLetterActionResult> {
  try {
    const validated = letterFormSchema.partial().parse(input);
    const raw = await updateLetter(name, validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/correspondence");
    revalidatePath(`/correspondence/${name}`);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "بروزرسانی نامه با خطا مواجه شد.") };
  }
}
