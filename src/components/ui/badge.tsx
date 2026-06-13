import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex h-6 items-center rounded-md border px-2 text-xs font-medium", {
  variants: {
    tone: {
      neutral: "border-border bg-surface-subtle text-text-muted",
      info: "border-blue-600/20 bg-blue-50 text-blue-700",
      success: "border-emerald-600/20 bg-emerald-50 text-emerald-700",
      warning: "border-amber-600/20 bg-amber-50 text-amber-700",
      danger: "border-red-600/20 bg-red-50 text-red-700",
    },
  },
  defaultVariants: {
    tone: "neutral",
  },
});

type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
