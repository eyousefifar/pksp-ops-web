import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type QueryValue = string | number | null | undefined;

type ListPaginationProps = {
  basePath: string;
  page: number;
  pageSize: number;
  itemCount: number;
  query?: Record<string, QueryValue>;
};

export function ListPagination({ basePath, page, pageSize, itemCount, query = {} }: ListPaginationProps) {
  const hasPrevious = page > 1;
  const hasNext = itemCount >= pageSize;

  if (!hasPrevious && !hasNext) {
    return null;
  }

  return (
    <nav
      aria-label="صفحه‌بندی فهرست"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3 text-sm text-text-muted"
    >
      <span>
        صفحه {new Intl.NumberFormat("fa-IR").format(page)} · نمایش {new Intl.NumberFormat("fa-IR").format(itemCount)} رکورد
      </span>
      <div className="flex items-center gap-2">
        {hasPrevious ? (
          <Button asChild variant="secondary" size="sm">
            <Link href={buildPageHref(basePath, query, page - 1)}>
              <ChevronRight size={16} aria-hidden="true" />
              قبلی
            </Link>
          </Button>
        ) : (
          <Button type="button" variant="secondary" size="sm" disabled>
            <ChevronRight size={16} aria-hidden="true" />
            قبلی
          </Button>
        )}
        {hasNext ? (
          <Button asChild variant="secondary" size="sm">
            <Link href={buildPageHref(basePath, query, page + 1)}>
              بعدی
              <ChevronLeft size={16} aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button type="button" variant="secondary" size="sm" disabled>
            بعدی
            <ChevronLeft size={16} aria-hidden="true" />
          </Button>
        )}
      </div>
    </nav>
  );
}

function buildPageHref(basePath: string, query: Record<string, QueryValue>, page: number) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    params.set(key, String(value));
  }

  // QA-034: page links preserve active filters while omitting the default first page.
  if (page > 1) {
    params.set("page", String(page));
  } else {
    params.delete("page");
  }

  const queryString = params.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}
