import Link from "next/link";
import { notFound } from "next/navigation";
import { getMeetingDetail } from "../adapters/frappe/get-meeting-detail";
import { meetingSchema } from "../model";
import { MeetingStatusBadge } from "../components/meeting-status-badge";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { Edit, Calendar, MapPin, ArrowLeft } from "lucide-react";
import { meetingCopy } from "../copy";

interface MeetingDetailScreenProps {
  name: string;
}

export async function MeetingDetailScreen({ name }: MeetingDetailScreenProps) {
  let meeting: ReturnType<typeof meetingSchema.parse> | null = null;

  try {
    const raw = await getMeetingDetail(name);
    meeting = meetingSchema.parse(raw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="جلسه" />;
  }

  if (!meeting) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">{meeting.subject}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <MeetingStatusBadge status={meeting.status} />
            <span className="text-sm text-text-muted">{meetingCopy.categories[meeting.event_category]}</span>
            <span className="text-sm text-text-muted">{meetingCopy.types[meeting.event_type]}</span>
          </div>
        </div>
        <Link href={`/meetings/${encodeURIComponent(name)}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit size={14} className="ml-1" />
            ویرایش
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        {meeting.starts_on && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-text-muted" />
            <span>شروع: {formatJalaliDateTime(meeting.starts_on)}</span>
          </div>
        )}
        {meeting.ends_on && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-text-muted" />
            <span>پایان: {formatJalaliDateTime(meeting.ends_on)}</span>
          </div>
        )}
        {meeting.location && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-text-muted" />
            <span>{meeting.location}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-text-soft">
          <span>آخرین بروزرسانی:</span>
          <span>{formatJalaliDateTime(meeting.modified)}</span>
        </div>
      </div>

      {meeting.description && (
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-2 text-sm font-medium">{meetingCopy.fields.description}</h3>
          <p className="whitespace-pre-wrap text-sm text-text">{meeting.description}</p>
        </div>
      )}

      <Link href="/meetings" className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-text">
        <ArrowLeft size={16} />
        بازگشت به لیست جلسات
      </Link>
    </div>
  );
}
