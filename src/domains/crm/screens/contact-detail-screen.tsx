import { notFound } from "next/navigation";
import { getContactDetail } from "../adapters/frappe/get-contact-detail";
import { getCommunicationsList } from "../adapters/frappe/get-communications-list";
import { contactSchema, communicationListResponseSchema, type Contact } from "../model";
import { ActivityTimeline } from "../components/activity-timeline";
import { CommunicationForm } from "../components/communication-form";
import { DetailLoadErrorState, RelatedSectionErrorState } from "@/components/ui/detail-load-error-state";
import { getContactDisplayName, getContactEmail, getContactMobile, getContactPhone } from "../contact-display";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { Mail, Phone, Building2 } from "lucide-react";

interface ContactDetailScreenProps {
  name: string;
}

export async function ContactDetailScreen({ name }: ContactDetailScreenProps) {
  let contact: Contact | null = null;
  let communications: ReturnType<typeof communicationListResponseSchema.parse>["data"] = [];
  let communicationsError = false;

  try {
    const contactRaw = await getContactDetail(name);
    contact = contactSchema.parse(contactRaw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="مخاطب" />;
  }

  if (!contact) {
    notFound();
  }

  try {
    const commsRaw = await getCommunicationsList({ referenceDoctype: "Contact", referenceName: name });
    communications = communicationListResponseSchema.parse({ data: commsRaw }).data;
  } catch {
    communicationsError = true;
  }

  const displayName = getContactDisplayName(contact);
  const email = getContactEmail(contact);
  const phone = getContactPhone(contact);
  const mobile = getContactMobile(contact);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{displayName}</h1>
        {contact.designation && (
          <p className="mt-1 text-sm text-text-muted">{contact.designation}</p>
        )}
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        {email && (
          <div className="flex items-center gap-2 text-sm">
            <Mail size={16} className="text-text-muted" />
            <span>{email}</span>
          </div>
        )}
        {phone && (
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} className="text-text-muted" />
            <span>{phone}</span>
          </div>
        )}
        {mobile && (
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} className="text-text-muted" />
            <span>{mobile}</span>
          </div>
        )}
        {contact.company_name && (
          <div className="flex items-center gap-2 text-sm">
            <Building2 size={16} className="text-text-muted" />
            <span>{contact.company_name}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-text-soft">
          <span>آخرین بروزرسانی:</span>
          <span>{formatJalaliDateTime(contact.modified)}</span>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium">فعالیت‌ها</h3>
        <CommunicationForm referenceDoctype="Contact" referenceName={name} />
        <div className="mt-4">
          {communicationsError ? (
            <RelatedSectionErrorState title="فعالیت‌های مخاطب بارگذاری نشد." />
          ) : (
            <ActivityTimeline communications={communications} />
          )}
        </div>
      </div>
    </div>
  );
}
