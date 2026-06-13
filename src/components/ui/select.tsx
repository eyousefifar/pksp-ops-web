import * as React from "react";
import { cn } from "@/lib/utils";

type SelectOption = {
  value: string;
  label: string;
};

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, id, "aria-describedby": ariaDescribedBy, ...props }, ref) => {
    const selectId = id ?? props.name;
    // QA-043: keep generated validation copy programmatically tied to the invalid control.
    const errorId = error && selectId ? `${selectId}-error` : undefined;
    const describedBy = [ariaDescribedBy, errorId].filter(Boolean).join(" ") || undefined;

    return (
      <div className="grid gap-1.5 text-sm font-medium text-text">
        {label ? <label htmlFor={selectId}>{label}</label> : null}
        <select
          id={selectId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            "h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-text transition-colors focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-text-soft",
            error && "border-danger",
            className,
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error ? (
          <span id={errorId} className="text-xs font-normal text-danger">
            {error}
          </span>
        ) : null}
      </div>
    );
  },
);

Select.displayName = "Select";
