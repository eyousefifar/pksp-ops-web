import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type FilterOption = {
  value: string;
  label: string;
};

type TextFilterField = {
  type: "text" | "search" | "date";
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
};

type SelectFilterField = {
  type: "select";
  name: string;
  label: string;
  defaultValue?: string;
  options: FilterOption[];
};

export type ListFilterField = TextFilterField | SelectFilterField;

type ListFilterFormProps = {
  action: string;
  ariaLabel: string;
  fields: ListFilterField[];
  clearHref: string;
  hiddenFields?: Record<string, string | number | null | undefined>;
  className?: string;
};

// QA-029: route-backed lists expose their existing ERPNext query filters with a shared, discoverable form.
export function ListFilterForm({
  action,
  ariaLabel,
  fields,
  clearHref,
  hiddenFields = {},
  className,
}: ListFilterFormProps) {
  return (
    <form
      action={action}
      aria-label={ariaLabel}
      className={cn("grid min-w-0 gap-3 rounded-lg border border-border bg-surface p-4 md:grid-cols-2 xl:grid-cols-4", className)}
    >
      {Object.entries(hiddenFields).map(([name, value]) =>
        value === undefined || value === null || value === "" ? null : (
          <input key={name} type="hidden" name={name} value={String(value)} />
        ),
      )}
      {fields.map((field) =>
        field.type === "select" ? (
          <Select
            key={field.name}
            name={field.name}
            label={field.label}
            defaultValue={field.defaultValue ?? ""}
            options={field.options}
          />
        ) : (
          <Input
            key={field.name}
            name={field.name}
            label={field.label}
            type={field.type}
            defaultValue={field.defaultValue ?? ""}
            placeholder={field.placeholder}
          />
        ),
      )}
      <div className="flex flex-wrap items-end gap-2 md:col-span-2 xl:col-span-4">
        <Button type="submit" variant="primary">
          <Search size={16} aria-hidden="true" />
          اعمال فیلتر
        </Button>
        <Button asChild variant="ghost">
          <Link href={clearHref}>
            <RotateCcw size={16} aria-hidden="true" />
            پاک کردن
          </Link>
        </Button>
      </div>
    </form>
  );
}
