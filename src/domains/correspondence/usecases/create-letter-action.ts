"use server";

import { revalidatePath } from "next/cache";
import { createLetter } from "../adapters/frappe/create-letter";
import { letterCreateInputSchema, type LetterCreateInput } from "../model";
import { mutationErrorMessage } from "@/lib/frappe/action-errors";

export type CreateLetterActionResult =
  | { success: true; data: { name: string } }
  | { success: false; error: string };

export async function createLetterAction(input: LetterCreateInput): Promise<CreateLetterActionResult> {
  try {
    const validated = letterCreateInputSchema.parse(input);
    const raw = await createLetter(validated);
    const data = (raw as { data: { name: string } }).data;
    revalidatePath("/correspondence");
    return { success: true, data };
  } catch (error) {
    return { success: false, error: mutationErrorMessage(error, "ثبت نامه با خطا مواجه شد.") };
  }
}
