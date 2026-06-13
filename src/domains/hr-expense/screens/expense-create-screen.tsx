import { ExpenseForm } from "../components/expense-form";
import { expenseCopy } from "../copy";
import { getCurrentEmployeeSuggestion } from "@/domains/hr/usecases/get-current-employee-suggestion";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export async function ExpenseCreateScreen() {
  const [employeeSuggestion, linkOptions] = await Promise.all([
    getCurrentEmployeeSuggestion(),
    getLinkFieldOptionsMap({
      currencies: { doctype: "Currency" },
      projects: { doctype: "Project", labelField: "project_name", limit: 50, orderBy: "modified desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{expenseCopy.create}</h1>
      <ExpenseForm employeeSuggestion={employeeSuggestion} linkOptions={linkOptions} />
    </div>
  );
}
