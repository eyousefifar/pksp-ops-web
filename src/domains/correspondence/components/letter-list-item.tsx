import Link from "next/link";
import type { CorrespondenceLetter } from "../model";
import { LetterStatusBadge } from "./letter-status-badge";
import { LetterPriorityBadge } from "./letter-priority-badge";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { correspondenceCopy } from "../copy";

interface LetterListItemProps {
  letter: CorrespondenceLetter;
}

export function LetterListItem({ letter }: LetterListItemProps) {
  return (
    <Link
      href={`/correspondence/${encodeURIComponent(letter.name)}`}
      className="block min-w-0 max-w-full rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center">
          <span className="min-w-0 max-w-full break-words text-sm font-medium text-text sm:truncate">
            {letter.title}
          </span>
          <LetterStatusBadge status={letter.status} />
        </div>
        <div className="mt-2 flex min-w-0 max-w-full flex-wrap gap-x-3 gap-y-1 text-xs text-text-soft">
          <span className="min-w-0 max-w-full break-words">{correspondenceCopy.letterTypes[letter.letter_type]}</span>
          <LetterPriorityBadge priority={letter.priority} />
          {letter.sender && <span className="min-w-0 max-w-full break-words">از: {letter.sender}</span>}
          {letter.recipient && <span className="min-w-0 max-w-full break-words">به: {letter.recipient}</span>}
          <span className="min-w-0 max-w-full break-words">{formatJalaliDateTime(letter.modified)}</span>
        </div>
      </div>
    </Link>
  );
}
