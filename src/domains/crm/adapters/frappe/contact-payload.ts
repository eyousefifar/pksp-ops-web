import type { ContactCreateInput } from "../../model";

export function buildContactPayload(input: ContactCreateInput) {
  const { email_id, phone, mobile_no, ...rest } = input;
  const payload: Record<string, unknown> = { ...rest };
  const email = email_id?.trim();
  const primaryPhone = phone?.trim();
  const primaryMobile = mobile_no?.trim();

  if (email) {
    // QA-019: ERPNext Contact email_id is read-only; editable emails live in email_ids.
    payload.email_ids = [{ email_id: email, is_primary: 1 }];
  }

  const phoneRows: Array<{
    phone: string;
    is_primary_phone: 0 | 1;
    is_primary_mobile_no: 0 | 1;
  }> = [];

  if (primaryPhone) {
    phoneRows.push({
      phone: primaryPhone,
      is_primary_phone: 1,
      is_primary_mobile_no: primaryPhone === primaryMobile ? 1 : 0,
    });
  }

  if (primaryMobile && primaryMobile !== primaryPhone) {
    phoneRows.push({
      phone: primaryMobile,
      is_primary_phone: 0,
      is_primary_mobile_no: 1,
    });
  }

  if (phoneRows.length > 0) {
    // QA-019: ERPNext Contact phone/mobile_no summaries are read-only child-table projections.
    payload.phone_nos = phoneRows;
  }

  return payload;
}
