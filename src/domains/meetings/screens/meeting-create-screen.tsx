import { MeetingForm } from "../components/meeting-form";
import { meetingCopy } from "../copy";

export function MeetingCreateScreen() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{meetingCopy.create}</h1>
      <MeetingForm />
    </div>
  );
}
