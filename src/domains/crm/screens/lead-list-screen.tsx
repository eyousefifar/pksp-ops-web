import Link from "next/link";
import { getLeadsList } from "../adapters/frappe/get-leads-list";
import { leadListResponseSchema, type Lead } from "../model";
import { LeadListItem } from "../components/lead-list-item";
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

interface LeadListScreenProps {
  status?: string;
  utmSource?: string;
  search?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(crmCopy.lead.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر (جدیدترین)" },
  { value: "modified_asc", label: "آخرین تغییر (قدیمی‌ترین)" },
  { value: "lead_name_asc", label: "نام سرنخ" },
  { value: "status_asc", label: "وضعیت" },
  { value: "company_name_asc", label: "شرکت" },
];

export async function LeadListScreen({ status, utmSource, search, page = 1, sort }: LeadListScreenProps) {
  let leads: Lead[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getLeadsList({
      status,
      utmSource,
      search,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = leadListResponseSchema.parse({ data: raw });
    leads = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={crmCopy.lead.plural}
        entityLabel="سرنخ‌ها"
        sourceLabel="Lead"
        retryHref="/crm/leads"
        createHref="/crm/leads/new"
        createLabel={crmCopy.lead.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{crmCopy.lead.plural}</h1>
        <Link href="/crm/leads/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {crmCopy.lead.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/crm/leads"
        ariaLabel="فیلترهای سرنخ‌ها"
        clearHref="/crm/leads"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "search",
            name: "search",
            label: "جستجو",
            defaultValue: search,
          },
          {
            type: "select",
            name: "status",
            label: crmCopy.lead.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "text",
            name: "utm_source",
            label: crmCopy.lead.fields.utm_source,
            defaultValue: utmSource,
          },
        ]}
      />
      <ListSortControl
        action="/crm/leads"
        ariaLabel="مرتب‌سازی سرنخ‌ها"
        value={currentSort}
        options={sortOptions}
        query={{ search, status, utm_source: utmSource }}
      />
      {leads.length === 0 ? (
        <CrmEmptyState
          message={crmCopy.empty.lead}
          actionLabel={crmCopy.lead.create}
          actionHref="/crm/leads/new"
        />
      ) : (
        <div className="grid gap-3">
          {leads.map((lead) => (
            <LeadListItem key={lead.name} lead={lead} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/crm/leads"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={leads.length}
        query={{ search, status, utm_source: utmSource, sort: currentSort }}
      />
    </div>
  );
}
