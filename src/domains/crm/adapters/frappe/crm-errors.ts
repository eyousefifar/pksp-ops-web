import { FrappeRequestError } from "@/lib/frappe/errors";

export function normalizeCrmError(error: unknown): FrappeRequestError {
  if (error instanceof FrappeRequestError) {
    return error;
  }

  const excType = (error as Record<string, unknown>)?.exc_type;
  const messageMap: Record<string, string> = {
    PermissionError: "شما دسترسی لازم برای این عملیات را ندارید.",
    ValidationError: "اطلاعات وارد شده صحیح نیست. لطفاً بررسی کنید.",
    DoesNotExistError: "رکورد مورد نظر یافت نشد.",
    DuplicateEntryError: "این رکورد قبلاً ثبت شده است.",
    MandatoryError: "لطفاً همه فیلدهای الزامی را تکمیل کنید.",
  };

  return new FrappeRequestError({
    status: 500,
    message: String(error),
    userMessageFa: messageMap[String(excType)] ?? "خطایی رخ داد. لطفاً دوباره تلاش کنید.",
    payload: error,
  });
}
