const fallbackUserMessageFa = "ارتباط با ERPNext برقرار نشد.";

export class FrappeRequestError extends Error {
  status: number;
  userMessageFa: string;
  payload?: unknown;

  constructor({
    status,
    message,
    userMessageFa = fallbackUserMessageFa,
    payload,
  }: {
    status: number;
    message: string;
    userMessageFa?: string;
    payload?: unknown;
  }) {
    super(message);
    this.name = "FrappeRequestError";
    this.status = status;
    this.userMessageFa = userMessageFa;
    this.payload = payload;
  }
}

export function isFrappeRequestError(error: unknown): error is FrappeRequestError {
  return error instanceof FrappeRequestError;
}

export function createFrappeRequestError(status: number, payload: unknown): FrappeRequestError {
  const message = extractFrappeMessages(payload)[0] ?? `ERPNext request failed with status ${status}.`;

  return new FrappeRequestError({
    status,
    message,
    userMessageFa: safeUserMessageForStatus(status),
    payload,
  });
}

export function toSafeFrappeError(error: unknown) {
  if (isFrappeRequestError(error)) {
    return {
      status: error.status,
      messageFa: error.userMessageFa,
    };
  }

  return {
    status: 500,
    messageFa: fallbackUserMessageFa,
  };
}

function safeUserMessageForStatus(status: number) {
  if (status === 401) {
    return "نشست ERPNext منقضی شده است. دوباره وارد سامانه شوید.";
  }

  if (status === 403) {
    return "شما به این عملیات در ERPNext دسترسی ندارید.";
  }

  if (status === 404) {
    return "رکورد مورد نظر در ERPNext پیدا نشد یا به آن دسترسی ندارید.";
  }

  if (status === 417) {
    return "داده‌های ارسالی با قوانین ERPNext سازگار نیست.";
  }

  return fallbackUserMessageFa;
}

function extractFrappeMessages(payload: unknown): string[] {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const record = payload as Record<string, unknown>;
  const messages: string[] = [];

  for (const key of ["message", "exception", "exc_type"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) {
      messages.push(value.trim());
    }
  }

  const serverMessages = record._server_messages;
  if (typeof serverMessages === "string") {
    messages.push(...parseServerMessages(serverMessages));
  }

  return messages;
}

function parseServerMessages(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.flatMap((entry) => {
      if (typeof entry !== "string") {
        return [];
      }

      try {
        const nested = JSON.parse(entry) as unknown;
        if (nested && typeof nested === "object" && typeof (nested as Record<string, unknown>).message === "string") {
          return [(nested as { message: string }).message];
        }
      } catch {
        return [entry];
      }

      return [];
    });
  } catch {
    return [];
  }
}
