import Link from "next/link";
import { getExpenseList } from "../adapters/frappe/get-expense-list";
import { expenseListResponseSchema, type ExpenseClaim } from "../model";
import { ExpenseListItem } from "../components/expense-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { expenseCopy } from "../copy";
import { Plus } from "lucide-react";

interface ExpenseListScreenProps {
  status?: string;
  employee?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(expenseCopy.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر" },
  { value: "expense_date_desc", label: "تاریخ هزینه (جدیدترین)" },
  { value: "expense_date_asc", label: "تاریخ هزینه (قدیمی‌ترین)" },
  { value: "amount_desc", label: "مبلغ" },
  { value: "employee_asc", label: "کارمند" },
  { value: "status_asc", label: "وضعیت" },
];

export async function ExpenseListScreen({ status, employee, page = 1, sort }: ExpenseListScreenProps) {
  let expenses: ExpenseClaim[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getExpenseList({
      status,
      employee,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = expenseListResponseSchema.parse(raw);
    expenses = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={expenseCopy.title}
        entityLabel="هزینه‌ها"
        sourceLabel="PKSP Expense Claim"
        retryHref="/hr/expense"
        createHref="/hr/expense/new"
        createLabel={expenseCopy.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{expenseCopy.title}</h1>
        <Link href="/hr/expense/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {expenseCopy.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/hr/expense"
        ariaLabel="فیلترهای هزینه‌ها"
        clearHref="/hr/expense"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "select",
            name: "status",
            label: expenseCopy.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "text",
            name: "employee",
            label: expenseCopy.fields.employee,
            defaultValue: employee,
            placeholder: "HR-EMP-00001",
          },
        ]}
      />
      <ListSortControl
        action="/hr/expense"
        ariaLabel="مرتب‌سازی هزینه‌ها"
        value={currentSort}
        options={sortOptions}
        query={{ status, employee }}
      />
      {expenses.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{expenseCopy.empty.description}</p>
          <Link href="/hr/expense/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{expenseCopy.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {expenses.map((expense) => (
            <ExpenseListItem key={expense.name} expense={expense} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/hr/expense"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={expenses.length}
        query={{ status, employee, sort: currentSort }}
      />
    </div>
  );
}
