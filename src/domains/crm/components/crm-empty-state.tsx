import { Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface CrmEmptyStateProps {
  message: string;
  actionLabel?: string;
  actionHref?: string;
}

export function CrmEmptyState({ message, actionLabel, actionHref }: CrmEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-subtle">
        <Users size={24} className="text-text-muted" />
      </div>
      <p className="text-sm text-text-muted">{message}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref}>
          <Button variant="primary">{actionLabel}</Button>
        </Link>
      )}
    </div>
  );
}
