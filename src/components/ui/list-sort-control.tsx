import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ListSortOption } from "@/lib/list-sorting";

type QueryValue = string | number | null | undefined;

type ListSortControlProps = {
  action: string;
  ariaLabel: string;
  value: string;
  options: ListSortOption[];
  query?: Record<string, QueryValue>;
  className?: string;
};

export function ListSortControl({
  action,
  ariaLabel,
  value,
  options,
  query = {},
  className,
}: ListSortControlProps) {
  return (
    <form
      action={action}
      aria-label={ariaLabel}
      className={cn("flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-3", className)}
    >
      {Object.entries(query).map(([name, queryValue]) =>
        queryValue === undefined || queryValue === null || queryValue === "" ? null : (
          <input key={name} type="hidden" name={name} value={String(queryValue)} />
        ),
      )}
      <div className="w-full min-w-52 sm:w-72">
        <Select name="sort" label="مرتب‌سازی" defaultValue={value} options={options} />
      </div>
      <Button type="submit" variant="secondary">
        <ArrowUpDown size={16} aria-hidden="true" />
        مرتب‌سازی
      </Button>
    </form>
  );
}
