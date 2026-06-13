"use server";

import { revalidatePath } from "next/cache";
import { createCustomer } from "../adapters/frappe/create-customer";
import { customerCreateInputSchema, type CustomerCreateInput } from "../model";
import { normalizeCrmError } from "../adapters/frappe/crm-errors";

export type CreateCustomerActionResult =
  | { success: true; data: { name: string; customer_name: string } }
  | { success: false; error: string };

export async function createCustomerAction(
  input: CustomerCreateInput,
): Promise<CreateCustomerActionResult> {
  try {
    const validated = customerCreateInputSchema.parse(input);
    const raw = await createCustomer(validated);
    const data = (raw as { data: { name: string; customer_name: string } }).data;
    revalidatePath("/crm/customers");
    return { success: true, data };
  } catch (error) {
    const normalized = normalizeCrmError(error);
    return { success: false, error: normalized.userMessageFa };
  }
}
