import Link from "next/link";
import { notFound } from "next/navigation";
import { getExpenseDetail } from "../adapters/frappe/get-expense-detail";
import { expenseResponseSchema, type ExpenseClaim } from "../model";
import { ExpenseStatusBadge } from "../components/expense-status-badge";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { expenseCopy } from "../copy";
import { formatJalaliDate, formatJalaliDateTime } from "@/lib/jalali/format";
import { Edit } from "lucide-react";

interface ExpenseDetailScreenProps {
  name: string;
}

export async function ExpenseDetailScreen({ name }: ExpenseDetailScreenProps) {
  let expense: ExpenseClaim | null = null;

  try {
    const raw = await getExpenseDetail(name);
    const parsed = expenseResponseSchema.parse(raw);
    expense = parsed.data;
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="هزینه" />;
  }

  if (!expense) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-text">{expense.name}</h1>
            <ExpenseStatusBadge status={expense.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">
            {expense.employee_name || expense.employee}
          </p>
        </div>
        <Link href={`/hr/expense/${encodeURIComponent(expense.name)}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit size={14} className="ml-1" />
            {expenseCopy.edit}
          </Button>
        </Link>
      </div>

      <div className="rounded-lg border border-border bg-surface p-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-text-soft">{expenseCopy.fields.expense_type}</dt>
            <dd className="text-sm font-medium text-text">
              {expenseCopy.types[expense.expense_type] ?? expense.expense_type}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{expenseCopy.fields.amount}</dt>
            <dd className="text-sm font-medium text-text">
              {new Intl.NumberFormat("fa-IR").format(expense.amount)}{" "}
              <span className="text-text-muted">{expense.currency || "IRR"}</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{expenseCopy.fields.expense_date}</dt>
            <dd className="text-sm font-medium text-text">
              {expense.expense_date ? formatJalaliDate(expense.expense_date) : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{expenseCopy.fields.employee}</dt>
            <dd className="text-sm font-medium text-text">
              {expense.employee_name || expense.employee}
            </dd>
          </div>
          {expense.project && (
            <div>
              <dt className="text-xs text-text-soft">{expenseCopy.fields.project}</dt>
              <dd className="text-sm font-medium text-text">{expense.project}</dd>
            </div>
          )}
          {expense.approver && (
            <div>
              <dt className="text-xs text-text-soft">{expenseCopy.fields.approver}</dt>
              <dd className="text-sm font-medium text-text">{expense.approver}</dd>
            </div>
          )}
        </dl>
        {expense.description && (
          <div className="mt-4 border-t border-border pt-4">
            <dt className="text-xs text-text-soft">{expenseCopy.fields.description}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-text">{expense.description}</dd>
          </div>
        )}
      </div>

      <div className="text-xs text-text-soft">
        <p>ایجاد: {expense.creation ? formatJalaliDateTime(expense.creation) : "—"}</p>
        <p>آخرین تغییر: {expense.modified ? formatJalaliDateTime(expense.modified) : "—"}</p>
      </div>
    </div>
  );
}
