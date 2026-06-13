"use server";

import { revalidatePath } from "next/cache";
import { createContact } from "../adapters/frappe/create-contact";
import { contactCreateInputSchema, type ContactCreateInput } from "../model";
import { normalizeCrmError } from "../adapters/frappe/crm-errors";

export type CreateContactActionResult =
  | { success: true; data: { name: string; first_name: string } }
  | { success: false; error: string };

export async function createContactAction(
  input: ContactCreateInput,
): Promise<CreateContactActionResult> {
  try {
    const validated = contactCreateInputSchema.parse(input);
    const raw = await createContact(validated);
    const data = (raw as { data: { name: string; first_name: string } }).data;
    revalidatePath("/crm/contacts");
    for (const link of validated.links ?? []) {
      if (link.link_doctype === "Customer") {
        // QA-018: refresh the parent Customer detail so newly linked contacts show immediately.
        revalidatePath(`/crm/customers/${encodeURIComponent(link.link_name)}`);
      }
    }
    return { success: true, data };
  } catch (error) {
    const normalized = normalizeCrmError(error);
    return { success: false, error: normalized.userMessageFa };
  }
}
