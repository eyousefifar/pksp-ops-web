import Link from "next/link";
import type { ExpenseClaim } from "../model";
import { ExpenseStatusBadge } from "./expense-status-badge";
import { expenseCopy } from "../copy";
import { formatJalaliDate } from "@/lib/jalali/format";

interface ExpenseListItemProps {
  expense: ExpenseClaim;
}

export function ExpenseListItem({ expense }: ExpenseListItemProps) {
  return (
    <Link
      href={`/hr/expense/${encodeURIComponent(expense.name)}`}
      className="block rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-text">{expense.name}</span>
            <ExpenseStatusBadge status={expense.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">
            {expense.employee_name || expense.employee}
          </p>
          {expense.description && (
            <p className="mt-1 truncate text-sm text-text-soft">{expense.description}</p>
          )}
        </div>
        <div className="text-left">
          <p className="text-sm font-semibold text-text">
            {new Intl.NumberFormat("fa-IR").format(expense.amount)}
            <span className="mr-1 text-xs text-text-muted">{expense.currency || "IRR"}</span>
          </p>
          <p className="mt-0.5 text-xs text-text-soft">
            {expense.expense_date ? formatJalaliDate(expense.expense_date) : "—"}
          </p>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs text-text-soft">
        <span>{expenseCopy.types[expense.expense_type] ?? expense.expense_type}</span>
        {expense.project && <span>· {expense.project}</span>}
      </div>
    </Link>
  );
}
