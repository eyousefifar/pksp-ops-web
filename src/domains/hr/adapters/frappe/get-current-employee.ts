import "server-only";
import { z } from "zod";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import type { CurrentEmployeeSuggestion } from "../../employee";

const currentEmployeeResponseSchema = z.object({
  message: z
    .object({
      name: z.string().min(1),
      employee_name: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
});

export async function getCurrentEmployee(): Promise<CurrentEmployeeSuggestion | null> {
  const session = await readAuthSession();

  if (!session?.sid || !session.user) {
    return null;
  }

  const client = createFrappeClient({ sessionId: session.sid, requireSession: true });
  const raw = await client.request<unknown>("/api/method/frappe.client.get_value", {
    query: {
      doctype: "Employee",
      fieldname: ["name", "employee_name"],
      filters: { user_id: session.user },
    },
  });
  const parsed = currentEmployeeResponseSchema.safeParse(raw);
  const employee = parsed.success ? parsed.data.message : null;

  if (!employee) {
    return null;
  }

  return {
    name: employee.name,
    employeeName: employee.employee_name ?? undefined,
  };
}

