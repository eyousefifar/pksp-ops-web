import { formatJalaliDate, formatJalaliDateTime, formatIrr } from "@/lib/jalali/format";

type DateDisplayProps = {
  value: Date | string | number;
  withTime?: boolean;
};

export function DateDisplay({ value, withTime = false }: DateDisplayProps) {
  return <time dateTime={new Date(value).toISOString()}>{withTime ? formatJalaliDateTime(value) : formatJalaliDate(value)}</time>;
}

type AmountDisplayProps = {
  value: number;
};

export function AmountDisplay({ value }: AmountDisplayProps) {
  return <span>{formatIrr(value)}</span>;
}

