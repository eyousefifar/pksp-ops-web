import Link from "next/link";
import { getLeaveList } from "../adapters/frappe/get-leave-list";
import { leaveListResponseSchema, type LeaveApplication } from "../model";
import { LeaveListItem } from "../components/leave-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { hrCopy } from "../copy";
import { Plus } from "lucide-react";

interface LeaveListScreenProps {
  status?: string;
  employee?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(hrCopy.leave.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر" },
  { value: "from_date_desc", label: "شروع مرخصی (جدیدترین)" },
  { value: "from_date_asc", label: "شروع مرخصی (قدیمی‌ترین)" },
  { value: "employee_asc", label: "کارمند" },
  { value: "status_asc", label: "وضعیت" },
  { value: "total_leave_days_desc", label: "تعداد روز" },
];

export async function LeaveListScreen({ status, employee, page = 1, sort }: LeaveListScreenProps) {
  let leaves: LeaveApplication[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getLeaveList({
      status,
      employee,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = leaveListResponseSchema.parse(raw);
    leaves = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={hrCopy.leave.title}
        entityLabel="درخواست‌های مرخصی"
        sourceLabel="PKSP Leave Application"
        retryHref="/hr/leave"
        createHref="/hr/leave/new"
        createLabel={hrCopy.leave.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{hrCopy.leave.title}</h1>
        <Link href="/hr/leave/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {hrCopy.leave.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/hr/leave"
        ariaLabel="فیلترهای مرخصی"
        clearHref="/hr/leave"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "select",
            name: "status",
            label: hrCopy.leave.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "text",
            name: "employee",
            label: hrCopy.leave.fields.employee,
            defaultValue: employee,
            placeholder: "HR-EMP-00001",
          },
        ]}
      />
      <ListSortControl
        action="/hr/leave"
        ariaLabel="مرتب‌سازی مرخصی"
        value={currentSort}
        options={sortOptions}
        query={{ status, employee }}
      />
      {leaves.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{hrCopy.leave.empty.description}</p>
          <Link href="/hr/leave/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{hrCopy.leave.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {leaves.map((leave) => (
            <LeaveListItem key={leave.name} leave={leave} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/hr/leave"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={leaves.length}
        query={{ status, employee, sort: currentSort }}
      />
    </div>
  );
}
