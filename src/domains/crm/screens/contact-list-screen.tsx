import Link from "next/link";
import { getContactsList } from "../adapters/frappe/get-contacts-list";
import { contactListResponseSchema, type Contact } from "../model";
import { ContactListItem } from "../components/contact-list-item";
import { CrmEmptyState } from "../components/crm-empty-state";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { crmCopy } from "../copy";
import { Plus } from "lucide-react";

interface ContactListScreenProps {
  search?: string;
  page?: number;
  sort?: string;
}

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر (جدیدترین)" },
  { value: "modified_asc", label: "آخرین تغییر (قدیمی‌ترین)" },
  { value: "first_name_asc", label: "نام" },
  { value: "last_name_asc", label: "نام خانوادگی" },
  { value: "company_name_asc", label: "شرکت" },
];

export async function ContactListScreen({ search, page = 1, sort }: ContactListScreenProps) {
  let contacts: Contact[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getContactsList({
      search,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = contactListResponseSchema.parse({ data: raw });
    contacts = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={crmCopy.contact.plural}
        entityLabel="تماس‌ها"
        sourceLabel="Contact"
        retryHref="/crm/contacts"
        createHref="/crm/contacts/new"
        createLabel={crmCopy.contact.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{crmCopy.contact.plural}</h1>
        <Link href="/crm/contacts/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {crmCopy.contact.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/crm/contacts"
        ariaLabel="فیلترهای تماس‌ها"
        clearHref="/crm/contacts"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "search",
            name: "search",
            label: "جستجو",
            defaultValue: search,
          },
        ]}
      />
      <ListSortControl
        action="/crm/contacts"
        ariaLabel="مرتب‌سازی تماس‌ها"
        value={currentSort}
        options={sortOptions}
        query={{ search }}
      />
      {contacts.length === 0 ? (
        <CrmEmptyState
          message={crmCopy.empty.contact}
          actionLabel={crmCopy.contact.create}
          actionHref="/crm/contacts/new"
        />
      ) : (
        <div className="grid gap-3">
          {contacts.map((contact) => (
            <ContactListItem key={contact.name} contact={contact} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/crm/contacts"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={contacts.length}
        query={{ search, sort: currentSort }}
      />
    </div>
  );
}
