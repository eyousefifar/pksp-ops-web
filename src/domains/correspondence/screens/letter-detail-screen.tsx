import Link from "next/link";
import { notFound } from "next/navigation";
import { getLetterDetail } from "../adapters/frappe/get-letter-detail";
import { correspondenceLetterSchema } from "../model";
import { LetterStatusBadge } from "../components/letter-status-badge";
import { LetterPriorityBadge } from "../components/letter-priority-badge";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { Edit, ArrowLeft } from "lucide-react";
import { correspondenceCopy } from "../copy";

interface LetterDetailScreenProps {
  name: string;
}

export async function LetterDetailScreen({ name }: LetterDetailScreenProps) {
  let letter: ReturnType<typeof correspondenceLetterSchema.parse> | null = null;

  try {
    const raw = await getLetterDetail(name);
    letter = correspondenceLetterSchema.parse(raw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="نامه" />;
  }

  if (!letter) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">{letter.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <LetterStatusBadge status={letter.status} />
            <LetterPriorityBadge priority={letter.priority} />
            <span className="text-sm text-text-muted">{correspondenceCopy.letterTypes[letter.letter_type]}</span>
          </div>
        </div>
        <Link href={`/correspondence/${encodeURIComponent(name)}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit size={14} className="ml-1" />
            ویرایش
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        {letter.subject && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.subject}:</span>{" "}
            <span className="text-text">{letter.subject}</span>
          </div>
        )}
        {letter.sender && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.sender}:</span>{" "}
            <span className="text-text">{letter.sender}</span>
          </div>
        )}
        {letter.recipient && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.recipient}:</span>{" "}
            <span className="text-text">{letter.recipient}</span>
          </div>
        )}
        {letter.project && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.project}:</span>{" "}
            <span className="text-text">{letter.project}</span>
          </div>
        )}
        {letter.department && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.department}:</span>{" "}
            <span className="text-text">{letter.department}</span>
          </div>
        )}
        <div className="text-sm text-text-soft">
          <span>آخرین بروزرسانی:</span>{" "}
          <span>{formatJalaliDateTime(letter.modified)}</span>
        </div>
      </div>

      {letter.body && (
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-2 text-sm font-medium">{correspondenceCopy.fields.body}</h3>
          <p className="whitespace-pre-wrap text-sm text-text">{letter.body}</p>
        </div>
      )}

      <Link href="/correspondence" className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-text">
        <ArrowLeft size={16} />
        بازگشت به لیست مکاتبات
      </Link>
    </div>
  );
}
