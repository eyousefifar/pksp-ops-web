interface ContactIdentity {
  name: string;
  first_name?: string;
  last_name?: string;
  company_name?: string;
  email_id?: string;
  phone?: string;
  mobile_no?: string;
  email_ids?: Array<{ email_id?: string; is_primary?: boolean }>;
  phone_nos?: Array<{
    phone?: string;
    is_primary_phone?: boolean;
    is_primary_mobile_no?: boolean;
  }>;
}

export function getContactDisplayName(contact: ContactIdentity) {
  const personalName = [contact.first_name, contact.last_name]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");

  if (personalName) return personalName;

  // ERPNext customer-linked contacts can omit personal names, so keep record
  // titles anchored to the best durable identity instead of rendering blank.
  return (
    contact.company_name?.trim() ||
    getContactEmail(contact) ||
    getContactMobile(contact) ||
    getContactPhone(contact) ||
    contact.name
  );
}

export function getContactEmail(contact: ContactIdentity) {
  return (
    contact.email_id?.trim() ||
    contact.email_ids?.find((row) => row.is_primary)?.email_id?.trim() ||
    contact.email_ids?.find((row) => row.email_id?.trim())?.email_id?.trim() ||
    ""
  );
}

export function getContactPhone(contact: ContactIdentity) {
  return (
    contact.phone?.trim() ||
    contact.phone_nos?.find((row) => row.is_primary_phone)?.phone?.trim() ||
    ""
  );
}

export function getContactMobile(contact: ContactIdentity) {
  return (
    contact.mobile_no?.trim() ||
    contact.phone_nos?.find((row) => row.is_primary_mobile_no)?.phone?.trim() ||
    ""
  );
}
