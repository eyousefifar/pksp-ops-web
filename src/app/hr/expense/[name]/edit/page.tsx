import { ExpenseForm } from "@/domains/hr-expense/components/expense-form";
import { getExpenseDetail } from "@/domains/hr-expense/adapters/frappe/get-expense-detail";
import { expenseClaimSchema } from "@/domains/hr-expense/model";
import { notFound } from "next/navigation";
import { expenseCopy } from "@/domains/hr-expense/copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ExpenseEditPage({ params }: PageProps) {
  const { name } = await params;
  let expense = null;

  try {
    const raw = await getExpenseDetail(decodeURIComponent(name));
    expense = expenseClaimSchema.parse((raw as { data: unknown }).data);
  } catch {
    notFound();
  }

  if (!expense) notFound();
  const linkOptions = await getLinkFieldOptionsMap({
    currencies: { doctype: "Currency" },
    projects: { doctype: "Project", labelField: "project_name", limit: 50, orderBy: "modified desc" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{expenseCopy.edit}</h1>
      <ExpenseForm
        initialData={{
          name: expense.name,
          employee: expense.employee,
          expense_type: expense.expense_type,
          amount: expense.amount,
          currency: expense.currency || "IRR",
          expense_date: expense.expense_date,
          description: expense.description || "",
          project: expense.project || "",
        }}
        linkOptions={linkOptions}
      />
    </div>
  );
}
