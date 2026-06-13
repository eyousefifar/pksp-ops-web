import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { ExpenseUpdateInput } from "../../model";

export async function updateExpense(name: string, input: ExpenseUpdateInput) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const payload: Record<string, unknown> = {};

  if (input.employee !== undefined) payload.employee = input.employee;
  if (input.expense_type !== undefined) payload.expense_type = input.expense_type;
  if (input.amount !== undefined) payload.amount = input.amount;
  if (input.currency !== undefined) payload.currency = input.currency;
  if (input.expense_date !== undefined) payload.expense_date = input.expense_date;
  if (input.description !== undefined) payload.description = input.description;
  if (input.project !== undefined) payload.project = input.project;

  // QA-012: pass a plain object so the shared Frappe client serializes the body once.
  return client.request<unknown>(
    `/api/resource/PKSP%20Expense%20Claim/${encodeURIComponent(name)}`,
    {
      method: "PUT",
      body: payload,
    }
  );
}
