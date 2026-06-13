import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, "aria-describedby": ariaDescribedBy, ...props }, ref) => {
    const textareaId = id ?? props.name;
    // QA-043: keep generated validation copy programmatically tied to the invalid control.
    const errorId = error && textareaId ? `${textareaId}-error` : undefined;
    const describedBy = [ariaDescribedBy, errorId].filter(Boolean).join(" ") || undefined;

    return (
      <div className="grid gap-1.5 text-sm font-medium text-text">
        {label ? <label htmlFor={textareaId}>{label}</label> : null}
        <textarea
          id={textareaId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            "min-h-24 rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-text transition-colors placeholder:text-text-soft focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-text-soft",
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

Textarea.displayName = "Textarea";
