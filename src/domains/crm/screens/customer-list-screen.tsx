import Link from "next/link";
import { getCustomersList } from "../adapters/frappe/get-customers-list";
import { customerListResponseSchema, customerTypeSchema, type Customer } from "../model";
import { getCustomerTypeLabel } from "../customer-type-label";
import { CustomerListItem } from "../components/customer-list-item";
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

interface CustomerListScreenProps {
  customerType?: string;
  territory?: string;
  search?: string;
  page?: number;
  sort?: string;
}

const customerTypeOptions = [
  { value: "", label: "همه" },
  ...customerTypeSchema.options.map((customerType) => ({
    value: customerType,
    label: getCustomerTypeLabel(customerType),
  })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر (جدیدترین)" },
  { value: "modified_asc", label: "آخرین تغییر (قدیمی‌ترین)" },
  { value: "customer_name_asc", label: "نام مشتری" },
  { value: "customer_type_asc", label: "نوع مشتری" },
  { value: "territory_asc", label: "منطقه" },
];

export async function CustomerListScreen({
  customerType,
  territory,
  search,
  page = 1,
  sort,
}: CustomerListScreenProps) {
  let customers: Customer[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getCustomersList({
      customerType,
      territory,
      search,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = customerListResponseSchema.parse({ data: raw });
    customers = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={crmCopy.customer.plural}
        entityLabel="مشتریان"
        sourceLabel="Customer"
        retryHref="/crm/customers"
        createHref="/crm/customers/new"
        createLabel={crmCopy.customer.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{crmCopy.customer.plural}</h1>
        <Link href="/crm/customers/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {crmCopy.customer.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/crm/customers"
        ariaLabel="فیلترهای مشتریان"
        clearHref="/crm/customers"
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
            name: "customerType",
            label: crmCopy.customer.fields.customer_type,
            defaultValue: customerType,
            options: customerTypeOptions,
          },
          {
            type: "text",
            name: "territory",
            label: crmCopy.customer.fields.territory,
            defaultValue: territory,
          },
        ]}
      />
      <ListSortControl
        action="/crm/customers"
        ariaLabel="مرتب‌سازی مشتریان"
        value={currentSort}
        options={sortOptions}
        query={{ search, customerType, territory }}
      />
      {customers.length === 0 ? (
        <CrmEmptyState
          message={crmCopy.empty.customer}
          actionLabel={crmCopy.customer.create}
          actionHref="/crm/customers/new"
        />
      ) : (
        <div className="grid gap-3">
          {customers.map((customer) => (
            <CustomerListItem key={customer.name} customer={customer} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/crm/customers"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={customers.length}
        query={{ search, customerType, territory, sort: currentSort }}
      />
    </div>
  );
}
