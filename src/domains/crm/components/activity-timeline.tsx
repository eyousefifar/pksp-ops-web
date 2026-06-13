import { Phone, Mail, MessageSquare, Calendar, MapPin, MessageCircle } from "lucide-react";
import { type Communication, type CommunicationMedium } from "../model";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { cn } from "@/lib/utils";

const mediumIconMap: Record<CommunicationMedium, React.ReactNode> = {
  Phone: <Phone size={14} />,
  Email: <Mail size={14} />,
  Chat: <MessageSquare size={14} />,
  Meeting: <Calendar size={14} />,
  SMS: <MessageCircle size={14} />,
  Event: <Calendar size={14} />,
  Visit: <MapPin size={14} />,
  Other: <MessageSquare size={14} />,
};

interface ActivityTimelineProps {
  communications: Communication[];
}

export function ActivityTimeline({ communications }: ActivityTimelineProps) {
  if (communications.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-text-muted">
        فعالیتی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {communications.map((comm, index) => (
        <div
          key={comm.name}
          className={cn(
            "relative flex gap-3 pb-6",
            index !== communications.length - 1 && "border-r border-border pr-[11px]",
            index === communications.length - 1 && "pr-3",
          )}
        >
          {index !== communications.length - 1 && (
            <div className="absolute -right-[5px] top-0 flex h-2.5 w-2.5 items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-accent" />
            </div>
          )}
          {index === communications.length - 1 && (
            <div className="absolute right-0 top-0 flex h-2.5 w-2.5 items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-accent" />
            </div>
          )}
          <div className="mr-4 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-text-muted">{mediumIconMap[comm.communication_medium]}</span>
              <span className="text-sm font-medium">{comm.subject || "بدون موضوع"}</span>
            </div>
            <p className="mt-1 text-xs text-text-soft">
              {comm.creation ? formatJalaliDateTime(comm.creation) : "—"} — {comm.communication_medium}
            </p>
            {comm.content && (
              <div
                className="mt-2 text-sm text-text-muted"
                dangerouslySetInnerHTML={{ __html: comm.content }}
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
