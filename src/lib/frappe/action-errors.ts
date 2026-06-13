import { isFrappeRequestError, toSafeFrappeError } from "@/lib/frappe/errors";

export function mutationErrorMessage(error: unknown, fallbackMessageFa: string) {
  // QA-033: preserve safe ERPNext error categories instead of hiding them behind static action copy.
  if (isFrappeRequestError(error)) {
    return toSafeFrappeError(error).messageFa;
  }

  return fallbackMessageFa;
}
