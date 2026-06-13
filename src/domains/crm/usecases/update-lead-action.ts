"use server";

import { revalidatePath } from "next/cache";
import { updateLead } from "../adapters/frappe/update-lead";
import { leadUpdateInputSchema, type LeadUpdateInput } from "../model";
import { normalizeCrmError } from "../adapters/frappe/crm-errors";

export type UpdateLeadActionResult =
  | { success: true; data: { name: string; status: string } }
  | { success: false; error: string };

export async function updateLeadAction(
  name: string,
  input: LeadUpdateInput,
): Promise<UpdateLeadActionResult> {
  try {
    const validated = leadUpdateInputSchema.parse(input);
    const raw = await updateLead(name, validated);
    const data = (raw as { data: { name: string; status: string } }).data;
    revalidatePath(`/crm/leads/${name}`);
    revalidatePath("/crm/leads");
    return { success: true, data };
  } catch (error) {
    const normalized = normalizeCrmError(error);
    return { success: false, error: normalized.userMessageFa };
  }
}
