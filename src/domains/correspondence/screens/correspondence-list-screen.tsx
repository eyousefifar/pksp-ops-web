import Link from "next/link";
import { getLettersList } from "../adapters/frappe/get-letters-list";
import { letterListResponseSchema, type CorrespondenceLetter } from "../model";
import { LetterListItem } from "../components/letter-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { correspondenceCopy } from "../copy";
import { Plus } from "lucide-react";

interface CorrespondenceListScreenProps {
  status?: string;
  letterType?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: correspondenceCopy.filters.all },
  ...Object.entries(correspondenceCopy.statuses).map(([value, label]) => ({ value, label })),
];

const letterTypeOptions = [
  { value: "", label: correspondenceCopy.filters.all },
  ...Object.entries(correspondenceCopy.letterTypes).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر (جدیدترین)" },
  { value: "modified_asc", label: "آخرین تغییر (قدیمی‌ترین)" },
  { value: "title_asc", label: "عنوان" },
  { value: "status_asc", label: "وضعیت" },
  { value: "letter_type_asc", label: "نوع نامه" },
  { value: "priority_asc", label: "اولویت" },
];

export async function CorrespondenceListScreen({
  status,
  letterType,
  page = 1,
  sort,
}: CorrespondenceListScreenProps) {
  let letters: CorrespondenceLetter[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getLettersList({
      status,
      letter_type: letterType,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = letterListResponseSchema.parse(raw);
    letters = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={correspondenceCopy.title}
        entityLabel="مکاتبات"
        sourceLabel="PKSP Correspondence Letter"
        retryHref="/correspondence"
        createHref="/correspondence/new"
        createLabel={correspondenceCopy.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">{correspondenceCopy.title}</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/correspondence/workflows">
            <Button variant="secondary" size="sm">workflowها</Button>
          </Link>
          <Link href="/correspondence/letterheads">
            <Button variant="secondary" size="sm">سربرگ‌ها</Button>
          </Link>
          <Link href="/correspondence/new">
            <Button variant="primary" size="sm">
              <Plus size={16} className="ml-1" />
              {correspondenceCopy.create}
            </Button>
          </Link>
        </div>
      </div>
      <ListFilterForm
        action="/correspondence"
        ariaLabel="فیلترهای مکاتبات"
        clearHref="/correspondence"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "select",
            name: "status",
            label: correspondenceCopy.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "select",
            name: "letter_type",
            label: correspondenceCopy.fields.letter_type,
            defaultValue: letterType,
            options: letterTypeOptions,
          },
        ]}
      />
      <ListSortControl
        action="/correspondence"
        ariaLabel="مرتب‌سازی مکاتبات"
        value={currentSort}
        options={sortOptions}
        query={{ status, letter_type: letterType }}
      />
      {letters.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{correspondenceCopy.empty.description}</p>
          <Link href="/correspondence/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{correspondenceCopy.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {letters.map((letter) => (
            <LetterListItem key={letter.name} letter={letter} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/correspondence"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={letters.length}
        query={{ status, letter_type: letterType, sort: currentSort }}
      />
    </div>
  );
}
