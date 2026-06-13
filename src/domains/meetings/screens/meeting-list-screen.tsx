import Link from "next/link";
import { getMeetingsList } from "../adapters/frappe/get-meetings-list";
import { meetingListResponseSchema, type Meeting } from "../model";
import { MeetingListItem } from "../components/meeting-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { meetingCopy } from "../copy";
import { Plus } from "lucide-react";

interface MeetingListScreenProps {
  status?: string;
  category?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(meetingCopy.statuses).map(([value, label]) => ({ value, label })),
];

const categoryOptions = [
  { value: "", label: "همه" },
  ...Object.entries(meetingCopy.categories).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "starts_on_desc", label: "زمان شروع (جدیدترین)" },
  { value: "starts_on_asc", label: "زمان شروع (قدیمی‌ترین)" },
  { value: "subject_asc", label: "موضوع" },
  { value: "status_asc", label: "وضعیت" },
  { value: "event_category_asc", label: "دسته" },
];

export async function MeetingListScreen({ status, category, page = 1, sort }: MeetingListScreenProps) {
  let meetings: Meeting[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "starts_on_desc");

  try {
    const raw = await getMeetingsList({
      status,
      category,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = meetingListResponseSchema.parse(raw);
    meetings = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={meetingCopy.title}
        entityLabel="جلسات"
        sourceLabel="Event"
        retryHref="/meetings"
        createHref="/meetings/new"
        createLabel={meetingCopy.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{meetingCopy.title}</h1>
        <Link href="/meetings/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {meetingCopy.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/meetings"
        ariaLabel="فیلترهای جلسات"
        clearHref="/meetings"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "select",
            name: "status",
            label: meetingCopy.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "select",
            name: "category",
            label: meetingCopy.fields.category,
            defaultValue: category,
            options: categoryOptions,
          },
        ]}
      />
      <ListSortControl
        action="/meetings"
        ariaLabel="مرتب‌سازی جلسات"
        value={currentSort}
        options={sortOptions}
        query={{ status, category }}
      />
      {meetings.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{meetingCopy.empty.description}</p>
          <Link href="/meetings/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{meetingCopy.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {meetings.map((meeting) => (
            <MeetingListItem key={meeting.name} meeting={meeting} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/meetings"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={meetings.length}
        query={{ status, category, sort: currentSort }}
      />
    </div>
  );
}
