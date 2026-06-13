import Link from "next/link";
import { getAttendanceList } from "../adapters/frappe/get-attendance-list";
import { attendanceListResponseSchema, type Attendance } from "../model";
import { AttendanceListItem } from "../components/attendance-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { attendanceCopy } from "../copy";
import { Plus } from "lucide-react";

interface AttendanceListScreenProps {
  status?: string;
  employee?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(attendanceCopy.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "attendance_date_desc", label: "تاریخ حضور (جدیدترین)" },
  { value: "attendance_date_asc", label: "تاریخ حضور (قدیمی‌ترین)" },
  { value: "employee_asc", label: "کارمند" },
  { value: "status_asc", label: "وضعیت" },
  { value: "working_hours_desc", label: "ساعت کاری" },
];

export async function AttendanceListScreen({
  status,
  employee,
  dateFrom,
  dateTo,
  page = 1,
  sort,
}: AttendanceListScreenProps) {
  let attendances: Attendance[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "attendance_date_desc");

  try {
    const raw = await getAttendanceList({
      status,
      employee,
      date_from: dateFrom,
      date_to: dateTo,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = attendanceListResponseSchema.parse(raw);
    attendances = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={attendanceCopy.title}
        entityLabel="حضور و غیاب"
        sourceLabel="PKSP Attendance"
        retryHref="/hr/attendance"
        createHref="/hr/attendance/new"
        createLabel={attendanceCopy.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{attendanceCopy.title}</h1>
        <Link href="/hr/attendance/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {attendanceCopy.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/hr/attendance"
        ariaLabel="فیلترهای حضور و غیاب"
        clearHref="/hr/attendance"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "select",
            name: "status",
            label: attendanceCopy.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "text",
            name: "employee",
            label: attendanceCopy.fields.employee,
            defaultValue: employee,
            placeholder: "HR-EMP-00001",
          },
          {
            type: "date",
            name: "date_from",
            label: "از تاریخ",
            defaultValue: dateFrom,
          },
          {
            type: "date",
            name: "date_to",
            label: "تا تاریخ",
            defaultValue: dateTo,
          },
        ]}
      />
      <ListSortControl
        action="/hr/attendance"
        ariaLabel="مرتب‌سازی حضور و غیاب"
        value={currentSort}
        options={sortOptions}
        query={{ status, employee, date_from: dateFrom, date_to: dateTo }}
      />
      {attendances.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{attendanceCopy.empty.description}</p>
          <Link href="/hr/attendance/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{attendanceCopy.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {attendances.map((attendance) => (
            <AttendanceListItem key={attendance.name} attendance={attendance} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/hr/attendance"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={attendances.length}
        query={{ status, employee, date_from: dateFrom, date_to: dateTo, sort: currentSort }}
      />
    </div>
  );
}
