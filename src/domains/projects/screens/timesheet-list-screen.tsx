import Link from "next/link";
import { getTimesheetsList } from "../adapters/frappe/get-timesheets-list";
import { timesheetListResponseSchema, type Timesheet } from "../model";
import { TimesheetListItem } from "../components/timesheet-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { projectsCopy } from "../copy";
import { Plus } from "lucide-react";

interface TimesheetListScreenProps {
  employee?: string;
  status?: string;
  parentProject?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(projectsCopy.timesheet.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر" },
  { value: "start_date_desc", label: "تاریخ شروع (جدیدترین)" },
  { value: "start_date_asc", label: "تاریخ شروع (قدیمی‌ترین)" },
  { value: "employee_asc", label: "کارمند" },
  { value: "status_asc", label: "وضعیت" },
  { value: "total_hours_desc", label: "ساعت کل" },
  { value: "parent_project_asc", label: "پروژه" },
];

export async function TimesheetListScreen({
  employee,
  status,
  parentProject,
  page = 1,
  sort,
}: TimesheetListScreenProps) {
  let timesheets: Timesheet[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getTimesheetsList({
      employee,
      status,
      parent_project: parentProject,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = timesheetListResponseSchema.parse(raw);
    timesheets = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={projectsCopy.timesheet.title}
        entityLabel="برگه‌های زمان"
        sourceLabel="Timesheet"
        retryHref="/projects/timesheets"
        createHref="/projects/timesheets/new"
        createLabel={projectsCopy.timesheet.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{projectsCopy.timesheet.title}</h1>
        <Link href="/projects/timesheets/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {projectsCopy.timesheet.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/projects/timesheets"
        ariaLabel="فیلترهای برگه‌های زمان"
        clearHref="/projects/timesheets"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "text",
            name: "employee",
            label: projectsCopy.timesheet.fields.employee,
            defaultValue: employee,
            placeholder: "HR-EMP-00001",
          },
          {
            type: "select",
            name: "status",
            label: projectsCopy.timesheet.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "text",
            name: "project",
            label: projectsCopy.timesheet.fields.parent_project,
            defaultValue: parentProject,
            placeholder: "PROJ-0001",
          },
        ]}
      />
      <ListSortControl
        action="/projects/timesheets"
        ariaLabel="مرتب‌سازی برگه‌های زمان"
        value={currentSort}
        options={sortOptions}
        query={{ employee, status, project: parentProject }}
      />
      {timesheets.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{projectsCopy.timesheet.empty.description}</p>
          <Link href="/projects/timesheets/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{projectsCopy.timesheet.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {timesheets.map((ts) => (
            <TimesheetListItem key={ts.name} timesheet={ts} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/projects/timesheets"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={timesheets.length}
        query={{ employee, status, project: parentProject, sort: currentSort }}
      />
    </div>
  );
}
