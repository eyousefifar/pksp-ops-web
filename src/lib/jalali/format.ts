const dateFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatJalaliDate(value: Date | string | number) {
  return dateFormatter.format(new Date(value));
}

export function formatJalaliDateTime(value: Date | string | number) {
  return dateTimeFormatter.format(new Date(value));
}

export function formatIrr(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value) + " ریال";
}

