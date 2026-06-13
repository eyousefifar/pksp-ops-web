"use server";

import { revalidatePath } from "next/cache";
import { createCommunication } from "../adapters/frappe/create-communication";
import { communicationCreateInputSchema, type CommunicationCreateInput } from "../model";
import { normalizeCrmError } from "../adapters/frappe/crm-errors";

export type CreateCommunicationActionResult =
  | { success: true; data: { name: string; subject: string } }
  | { success: false; error: string };

export async function createCommunicationAction(
  input: CommunicationCreateInput,
): Promise<CreateCommunicationActionResult> {
  try {
    const validated = communicationCreateInputSchema.parse(input);
    const raw = await createCommunication(validated);
    const data = (raw as { data: { name: string; subject: string } }).data;
    revalidatePath(`/crm/leads/${input.reference_name}`);
    revalidatePath(`/crm/opportunities/${input.reference_name}`);
    revalidatePath(`/crm/customers/${input.reference_name}`);
    revalidatePath(`/crm/contacts/${input.reference_name}`);
    return { success: true, data };
  } catch (error) {
    const normalized = normalizeCrmError(error);
    return { success: false, error: normalized.userMessageFa };
  }
}
