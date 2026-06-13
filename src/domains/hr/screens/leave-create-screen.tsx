import { LeaveForm } from "../components/leave-form";
import { hrCopy } from "../copy";

export function LeaveCreateScreen() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{hrCopy.leave.create}</h1>
      <LeaveForm />
    </div>
  );
}
