"use server";

import { revalidatePath } from "next/cache";
import { createOpportunity } from "../adapters/frappe/create-opportunity";
import { getDefaultCompany } from "../adapters/frappe/get-default-company";
import { opportunityCreateInputSchema, type OpportunityCreateInput } from "../model";
import { normalizeCrmError } from "../adapters/frappe/crm-errors";

export type CreateOpportunityActionResult =
  | { success: true; data: { name: string; customer_name: string; status: string } }
  | { success: false; error: string };

export async function createOpportunityAction(
  input: OpportunityCreateInput,
): Promise<CreateOpportunityActionResult> {
  try {
    const validated = opportunityCreateInputSchema.parse(input);

    if (!validated.company) {
      const defaultCompany = await getDefaultCompany();
      if (defaultCompany) {
        validated.company = defaultCompany;
      }
    }

    const raw = await createOpportunity(validated);
    const data = (raw as { data: { name: string; customer_name: string; status: string } }).data;
    revalidatePath("/crm/opportunities");
    return { success: true, data };
  } catch (error) {
    const normalized = normalizeCrmError(error);
    return { success: false, error: normalized.userMessageFa };
  }
}
