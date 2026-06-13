import { MeetingForm } from "@/domains/meetings/components/meeting-form";
import { getMeetingDetail } from "@/domains/meetings/adapters/frappe/get-meeting-detail";
import { meetingSchema } from "@/domains/meetings/model";
import { notFound } from "next/navigation";
import { meetingCopy } from "@/domains/meetings/copy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function MeetingEditPage({ params }: PageProps) {
  const { name } = await params;
  let meeting: ReturnType<typeof meetingSchema.parse> | null = null;

  try {
    const raw = await getMeetingDetail(decodeURIComponent(name));
    meeting = meetingSchema.parse(raw);
  } catch {
    notFound();
  }

  if (!meeting) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{meetingCopy.edit}</h1>
      <MeetingForm
        initialData={{
          subject: meeting.subject,
          event_category: meeting.event_category,
          event_type: meeting.event_type,
          starts_on: meeting.starts_on,
          ends_on: meeting.ends_on ?? "",
          status: meeting.status,
          location: meeting.location ?? "",
          description: meeting.description ?? "",
          all_day: meeting.all_day ?? false,
          name: meeting.name,
        }}
      />
    </div>
  );
}
