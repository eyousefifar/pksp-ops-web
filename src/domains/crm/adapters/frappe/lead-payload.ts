import type { LeadCreateInput, LeadUpdateInput } from "../../model";

type LeadMutationInput = LeadCreateInput | LeadUpdateInput;

export function buildLeadPayload(input: LeadMutationInput) {
  const { notes, ...rest } = input;
  const payload: Record<string, unknown> = { ...rest };
  const note = notes?.trim();

  if (note) {
    // QA-015: ERPNext v16 stores Lead notes as hidden CRM Note child rows, not as a string.
    payload.notes = [{ note }];
  }

  return payload;
}

