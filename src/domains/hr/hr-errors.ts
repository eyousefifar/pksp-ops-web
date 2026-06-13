import { isFrappeRequestError, toSafeFrappeError } from "@/lib/frappe/errors";

const employeeLinkMessageFa =
  "کد کارمند واردشده در ERPNext پیدا نشد. Employee معتبر را انتخاب کنید یا با منابع انسانی هماهنگ کنید.";

export function normalizeHrMutationError(error: unknown, fallbackMessageFa: string) {
  if (isEmployeeLinkValidationError(error)) {
    return employeeLinkMessageFa;
  }

  if (isFrappeRequestError(error)) {
    return toSafeFrappeError(error).messageFa;
  }

  return fallbackMessageFa;
}

export function isEmployeeLinkValidationError(error: unknown) {
  const text = collectErrorText(error).join("\n");
  return /LinkValidationError/i.test(text) && /Could not find Employee/i.test(text);
}

function collectErrorText(value: unknown, depth = 0): string[] {
  if (depth > 3 || value === null || value === undefined) {
    return [];
  }

  if (typeof value === "string") {
    return [value];
  }

  if (value instanceof Error) {
    const pieces = [value.message];

    if (isFrappeRequestError(value) && value.payload) {
      pieces.push(...collectErrorText(value.payload, depth + 1));
    }

    return pieces;
  }

  if (Array.isArray(value)) {
    return value.flatMap((entry) => collectErrorText(entry, depth + 1));
  }

  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>).flatMap((entry) =>
      collectErrorText(entry, depth + 1),
    );
  }

  return [];
}
