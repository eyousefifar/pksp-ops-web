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
      className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text">{letter.title}</span>
          <LetterStatusBadge status={letter.status} />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-soft">
          <span>{correspondenceCopy.letterTypes[letter.letter_type]}</span>
          <LetterPriorityBadge priority={letter.priority} />
          {letter.sender && <span>از: {letter.sender}</span>}
          {letter.recipient && <span>به: {letter.recipient}</span>}
          <span>{formatJalaliDateTime(letter.modified)}</span>
        </div>
      </div>
    </Link>
  );
}
