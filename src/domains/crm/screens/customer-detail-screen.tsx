import Link from "next/link";
import { notFound } from "next/navigation";
import { getCustomerDetail } from "../adapters/frappe/get-customer-detail";
import { getCommunicationsList } from "../adapters/frappe/get-communications-list";
import { getContactsList } from "../adapters/frappe/get-contacts-list";
import { customerSchema, communicationListResponseSchema, contactListResponseSchema, type Customer, type Contact } from "../model";
import { getCustomerTypeLabel } from "../customer-type-label";
import { ActivityTimeline } from "../components/activity-timeline";
import { CommunicationForm } from "../components/communication-form";
import { ContactListItem } from "../components/contact-list-item";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState, RelatedSectionErrorState } from "@/components/ui/detail-load-error-state";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { Mail, Phone, MapPin, Building2, User, Plus } from "lucide-react";

interface CustomerDetailScreenProps {
  name: string;
}

export async function CustomerDetailScreen({ name }: CustomerDetailScreenProps) {
  let customer: Customer | null = null;
  let communications: ReturnType<typeof communicationListResponseSchema.parse>["data"] = [];
  let linkedContacts: Contact[] = [];
  let communicationsError = false;
  let linkedContactsError = false;

  try {
    const custRaw = await getCustomerDetail(name);
    customer = customerSchema.parse(custRaw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="مشتری" />;
  }

  if (!customer) {
    notFound();
  }

  try {
    const commsRaw = await getCommunicationsList({ referenceDoctype: "Customer", referenceName: name });
    communications = communicationListResponseSchema.parse({ data: commsRaw }).data;
  } catch {
    communicationsError = true;
  }

  try {
    const contactsRaw = await getContactsList({
      linkDoctype: "Customer",
      linkName: name,
      companyName: customer.customer_name,
      limit: 100,
    });
    linkedContacts = contactListResponseSchema.parse({ data: contactsRaw }).data;
  } catch {
    linkedContactsError = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">{customer.customer_name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-border bg-surface-subtle px-2 py-0.5 text-xs text-text-muted">
              {getCustomerTypeLabel(customer.customer_type)}
            </span>
            {customer.customer_group && (
              <span className="text-sm text-text-muted">{customer.customer_group}</span>
            )}
          </div>
        </div>
        {/* QA-017: hide edit until an implemented customer edit route exists. */}
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        {customer.email_id && (
          <div className="flex items-center gap-2 text-sm">
            <Mail size={16} className="text-text-muted" />
            <span>{customer.email_id}</span>
          </div>
        )}
        {customer.mobile_no && (
          <div className="flex items-center gap-2 text-sm">
            <Phone size={16} className="text-text-muted" />
            <span>{customer.mobile_no}</span>
          </div>
        )}
        {customer.territory && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-text-muted" />
            <span>{customer.territory}</span>
          </div>
        )}
        {customer.account_manager && (
          <div className="flex items-center gap-2 text-sm">
            <User size={16} className="text-text-muted" />
            <span>مدیر حساب: {customer.account_manager}</span>
          </div>
        )}
        {customer.tax_id && (
          <div className="flex items-center gap-2 text-sm">
            <Building2 size={16} className="text-text-muted" />
            <span>شناسه مالیاتی: {customer.tax_id}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-text-soft">
          <span>آخرین بروزرسانی:</span>
          <span>{formatJalaliDateTime(customer.modified)}</span>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-medium">تماس‌ها</h3>
          <Link href={`/crm/contacts/new?linkDoctype=Customer&linkName=${encodeURIComponent(name)}`}>
            <Button variant="ghost" size="sm">
              <Plus size={14} className="ml-1" />
              افزودن تماس
            </Button>
          </Link>
        </div>
        {linkedContactsError ? (
          <RelatedSectionErrorState title="تماس‌های مشتری بارگذاری نشد." />
        ) : linkedContacts.length === 0 ? (
          <p className="text-sm text-text-muted">تماسی ثبت نشده است.</p>
        ) : (
          <div className="grid gap-3">
            {linkedContacts.map((contact) => (
              <ContactListItem key={contact.name} contact={contact} />
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium">فعالیت‌ها</h3>
        <CommunicationForm referenceDoctype="Customer" referenceName={name} />
        <div className="mt-4">
          {communicationsError ? (
            <RelatedSectionErrorState title="فعالیت‌های مشتری بارگذاری نشد." />
          ) : (
            <ActivityTimeline communications={communications} />
          )}
        </div>
      </div>
    </div>
  );
}
