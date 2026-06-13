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
      className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text">{meeting.subject}</span>
          <MeetingStatusBadge status={meeting.status} />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-soft">
          {meeting.event_category && <span>{meeting.event_category}</span>}
          {meeting.location && <span>{meeting.location}</span>}
          {meeting.starts_on && <span>{formatJalaliDateTime(meeting.starts_on)}</span>}
        </div>
      </div>
    </Link>
  );
}
