export type ListSortOption = {
  value: string;
  label: string;
};

export function normalizeListSort(
  value: string | null | undefined,
  options: readonly ListSortOption[],
  fallback: string,
) {
  return options.some((option) => option.value === value) ? value as string : fallback;
}

export function getListOrderBy(
  sort: string | null | undefined,
  orderByBySort: Record<string, string>,
  fallback: string,
) {
  // QA-035: route-backed list sorting must be whitelisted before reaching ERPNext order_by.
  return orderByBySort[sort ?? ""] ?? orderByBySort[fallback] ?? orderByBySort[Object.keys(orderByBySort)[0]];
}
