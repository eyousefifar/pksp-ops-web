import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, "aria-describedby": ariaDescribedBy, ...props }, ref) => {
    const inputId = id ?? props.name;
    // QA-043: keep generated validation copy programmatically tied to the invalid control.
    const errorId = error && inputId ? `${inputId}-error` : undefined;
    const describedBy = [ariaDescribedBy, errorId].filter(Boolean).join(" ") || undefined;

    return (
      <div className="grid gap-1.5 text-sm font-medium text-text">
        {label ? <label htmlFor={inputId}>{label}</label> : null}
        <input
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            "h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-text transition-colors placeholder:text-text-soft focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-text-soft",
            error && "border-danger",
            className,
          )}
          {...props}
        />
        {error ? (
          <span id={errorId} className="text-xs font-normal text-danger">
            {error}
          </span>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
