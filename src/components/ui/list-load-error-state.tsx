import Link from "next/link";
import { AlertCircle, Lock, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StateBlock } from "@/components/ui/state";
import { isFrappeRequestError, toSafeFrappeError } from "@/lib/frappe/errors";

type ListLoadErrorStateProps = {
  error: unknown;
  title: string;
  entityLabel: string;
  sourceLabel: string;
  retryHref: string;
  createHref?: string;
  createLabel?: string;
};

export function ListLoadErrorState({
  error,
  title,
  entityLabel,
  sourceLabel,
  retryHref,
  createHref,
  createLabel,
}: ListLoadErrorStateProps) {
  const safeError = toSafeFrappeError(error);
  const isPermissionError = isFrappeRequestError(error) && error.status === 403;
  const stateTitle = isPermissionError
    ? `دسترسی به فهرست ${entityLabel} کافی نیست.`
    : `بارگذاری ${entityLabel} با خطا مواجه شد.`;
  const sourceDescription = `منبع ERPNext: ${sourceLabel}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">{title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          {createHref && createLabel ? (
            <Button asChild variant="primary" size="sm">
              <Link href={createHref}>
                <Plus size={16} className="ml-1" />
                {createLabel}
              </Link>
            </Button>
          ) : null}
          <Button asChild variant="secondary" size="sm">
            <Link href={retryHref}>
              <RefreshCw size={16} aria-hidden="true" />
              تلاش دوباره
            </Link>
          </Button>
        </div>
      </div>
      <StateBlock
        // QA-036: list read failures keep the module chrome and show the safe ERPNext reason.
        title={stateTitle}
        description={`${safeError.messageFa} ${sourceDescription}`}
        icon={isPermissionError ? <Lock size={20} /> : <AlertCircle size={20} />}
      />
    </div>
  );
}
