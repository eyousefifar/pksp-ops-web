import { notFound } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { isFrappeRequestError, toSafeFrappeError } from "@/lib/frappe/errors";
import { StateBlock } from "@/components/ui/state";

type DetailLoadErrorStateProps = {
  error: unknown;
  entityLabel: string;
};

type RelatedSectionErrorStateProps = {
  title: string;
  description?: string;
};

export function DetailLoadErrorState({ error, entityLabel }: DetailLoadErrorStateProps) {
  if (isFrappeRequestError(error) && error.status === 404) {
    notFound();
  }

  const safeError = toSafeFrappeError(error);

  return (
    <StateBlock
      // QA-032: non-404 ERPNext/schema errors should be visible diagnostics, not false 404 pages.
      title={`بارگذاری ${entityLabel} با خطا مواجه شد.`}
      description={safeError.messageFa}
      icon={<AlertCircle size={20} />}
    />
  );
}

export function RelatedSectionErrorState({
  title,
  description = "این بخش فعلا از ERPNext دریافت نشد. اطلاعات اصلی رکورد همچنان قابل مشاهده است.",
}: RelatedSectionErrorStateProps) {
  return (
    <StateBlock
      title={title}
      description={description}
      icon={<AlertCircle size={20} />}
      className="min-h-24"
    />
  );
}
