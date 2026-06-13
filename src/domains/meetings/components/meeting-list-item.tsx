import Link from "next/link";
import type { Meeting } from "../model";
import { MeetingStatusBadge } from "./meeting-status-badge";
import { formatJalaliDateTime } from "@/lib/jalali/format";

interface MeetingListItemProps {
  meeting: Meeting;
}

export function MeetingListItem({ meeting }: MeetingListItemProps) {
  return (
    <Link
      href={`/meetings/${encodeURIComponent(meeting.name)}`}
      className="block min-w-0 max-w-full rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center">
          <span className="min-w-0 max-w-full break-words text-sm font-medium text-text sm:truncate">
            {meeting.subject}
          </span>
          <MeetingStatusBadge status={meeting.status} />
        </div>
        <div className="mt-2 flex min-w-0 max-w-full flex-wrap gap-x-3 gap-y-1 text-xs text-text-soft">
          {meeting.event_category && (
            <span className="min-w-0 max-w-full break-words">{meeting.event_category}</span>
          )}
          {meeting.location && <span className="min-w-0 max-w-full break-words">{meeting.location}</span>}
          {meeting.starts_on && (
            <span className="min-w-0 max-w-full break-words">{formatJalaliDateTime(meeting.starts_on)}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
