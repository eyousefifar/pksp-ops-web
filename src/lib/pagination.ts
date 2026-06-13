export const DEFAULT_LIST_PAGE_SIZE = 20;

export function normalizePage(value: string | number | null | undefined) {
  const page = typeof value === "number" ? value : Number.parseInt(value ?? "1", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

export function getPageOffset(page: number, pageSize = DEFAULT_LIST_PAGE_SIZE) {
  // QA-034: ERPNext list APIs page by offset, so screens share one normalized offset calculation.
  return (normalizePage(page) - 1) * pageSize;
}
