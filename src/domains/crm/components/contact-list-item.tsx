import Link from "next/link";
import { type Contact } from "../model";
import { getContactDisplayName, getContactEmail, getContactMobile, getContactPhone } from "../contact-display";
import { formatJalaliDateTime } from "@/lib/jalali/format";

interface ContactListItemProps {
  contact: Contact;
}

export function ContactListItem({ contact }: ContactListItemProps) {
  const displayName = getContactDisplayName(contact);
  const email = getContactEmail(contact);
  const phone = getContactPhone(contact);
  const mobile = getContactMobile(contact);

  return (
    <Link
      href={`/crm/contacts/${encodeURIComponent(contact.name)}`}
      className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text">
            {displayName}
          </span>
          {contact.is_primary_contact && (
            <span className="rounded-md border border-emerald-600/20 bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-700">
              تماس اصلی
            </span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-soft">
          {contact.company_name && <span>{contact.company_name}</span>}
          {email && <span>{email}</span>}
          {phone && <span>{phone}</span>}
          {mobile && <span>{mobile}</span>}
          <span>{formatJalaliDateTime(contact.modified)}</span>
        </div>
      </div>
    </Link>
  );
}
