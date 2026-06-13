import Link from "next/link";
import { getOpportunitiesList } from "../adapters/frappe/get-opportunities-list";
import { opportunityListResponseSchema, type Opportunity } from "../model";
import { OpportunityListItem } from "../components/opportunity-list-item";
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

interface OpportunityListScreenProps {
  status?: string;
  salesStage?: string;
  search?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(crmCopy.opportunity.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر (جدیدترین)" },
  { value: "modified_asc", label: "آخرین تغییر (قدیمی‌ترین)" },
  { value: "expected_closing_asc", label: "تاریخ بستن" },
  { value: "opportunity_amount_desc", label: "مبلغ فرصت" },
  { value: "probability_desc", label: "احتمال" },
  { value: "status_asc", label: "وضعیت" },
  { value: "sales_stage_asc", label: "مرحله فروش" },
];

export async function OpportunityListScreen({
  status,
  salesStage,
  search,
  page = 1,
  sort,
}: OpportunityListScreenProps) {
  let opportunities: Opportunity[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getOpportunitiesList({
      status,
      salesStage,
      search,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = opportunityListResponseSchema.parse({ data: raw });
    opportunities = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={crmCopy.opportunity.plural}
        entityLabel="فرصت‌ها"
        sourceLabel="Opportunity"
        retryHref="/crm/opportunities"
        createHref="/crm/opportunities/new"
        createLabel={crmCopy.opportunity.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{crmCopy.opportunity.plural}</h1>
        <Link href="/crm/opportunities/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {crmCopy.opportunity.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/crm/opportunities"
        ariaLabel="فیلترهای فرصت‌ها"
        clearHref="/crm/opportunities"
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
            label: crmCopy.opportunity.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "text",
            name: "salesStage",
            label: crmCopy.opportunity.fields.sales_stage,
            defaultValue: salesStage,
          },
        ]}
      />
      <ListSortControl
        action="/crm/opportunities"
        ariaLabel="مرتب‌سازی فرصت‌ها"
        value={currentSort}
        options={sortOptions}
        query={{ search, status, salesStage }}
      />
      {opportunities.length === 0 ? (
        <CrmEmptyState
          message={crmCopy.empty.opportunity}
          actionLabel={crmCopy.opportunity.create}
          actionHref="/crm/opportunities/new"
        />
      ) : (
        <div className="grid gap-3">
          {opportunities.map((opp) => (
            <OpportunityListItem key={opp.name} opportunity={opp} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/crm/opportunities"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={opportunities.length}
        query={{ search, status, salesStage, sort: currentSort }}
      />
    </div>
  );
}
