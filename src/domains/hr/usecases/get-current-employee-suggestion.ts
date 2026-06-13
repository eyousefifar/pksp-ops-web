import "server-only";
import { getCurrentEmployee } from "../adapters/frappe/get-current-employee";
import type { CurrentEmployeeSuggestion } from "../employee";

export async function getCurrentEmployeeSuggestion(): Promise<CurrentEmployeeSuggestion | null> {
  try {
    return await getCurrentEmployee();
  } catch {
    // QA-013: the HR forms should still render when ERPNext denies Employee lookup.
    return null;
  }
}

