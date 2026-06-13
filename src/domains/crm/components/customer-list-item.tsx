import Link from "next/link";
import { type Customer } from "../model";
import { getCustomerTypeLabel } from "../customer-type-label";
import { formatJalaliDateTime } from "@/lib/jalali/format";

interface CustomerListItemProps {
  customer: Customer;
}

export function CustomerListItem({ customer }: CustomerListItemProps) {
  return (
    <Link
      href={`/crm/customers/${encodeURIComponent(customer.name)}`}
      className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text">{customer.customer_name}</span>
          <span className="rounded-md border border-border bg-surface-subtle px-1.5 py-0.5 text-xs text-text-muted">
            {getCustomerTypeLabel(customer.customer_type)}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-soft">
          {customer.customer_group && <span>{customer.customer_group}</span>}
          {customer.territory && <span>{customer.territory}</span>}
          {customer.email_id && <span>{customer.email_id}</span>}
          {customer.mobile_no && <span>{customer.mobile_no}</span>}
          <span>{formatJalaliDateTime(customer.modified)}</span>
        </div>
      </div>
    </Link>
  );
}
