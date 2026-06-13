import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { ExpenseCreateInput } from "../../model";

export async function createExpense(input: ExpenseCreateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {
    employee: input.employee,
    expense_type: input.expense_type,
    amount: input.amount,
    expense_date: input.expense_date,
    status: "Draft",
  };

  if (input.currency) payload.currency = input.currency;
  if (input.description) payload.description = input.description;
  if (input.project) payload.project = input.project;

  // QA-012: pass a plain object so the shared Frappe client serializes the body once.
  return client.request<unknown>("/api/resource/PKSP%20Expense%20Claim", {
    method: "POST",
    body: payload,
  });
}
