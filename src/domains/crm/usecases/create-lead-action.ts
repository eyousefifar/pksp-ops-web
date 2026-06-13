"use server";

import { revalidatePath } from "next/cache";
import { createLead } from "../adapters/frappe/create-lead";
import { leadCreateInputSchema, type LeadCreateInput } from "../model";
import { normalizeCrmError } from "../adapters/frappe/crm-errors";

export type CreateLeadActionResult =
  | { success: true; data: { name: string; lead_name: string; status: string } }
  | { success: false; error: string };

export async function createLeadAction(input: LeadCreateInput): Promise<CreateLeadActionResult> {
  try {
    const validated = leadCreateInputSchema.parse(input);
    const raw = await createLead(validated);
    const data = (raw as { data: { name: string; lead_name: string; status: string } }).data;
    revalidatePath("/crm/leads");
    return { success: true, data };
  } catch (error) {
    const normalized = normalizeCrmError(error);
    return { success: false, error: normalized.userMessageFa };
  }
}
