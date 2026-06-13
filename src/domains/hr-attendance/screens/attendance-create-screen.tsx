import { AttendanceForm } from "../components/attendance-form";
import { attendanceCopy } from "../copy";
import { getCurrentEmployeeSuggestion } from "@/domains/hr/usecases/get-current-employee-suggestion";

export async function AttendanceCreateScreen() {
  const employeeSuggestion = await getCurrentEmployeeSuggestion();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{attendanceCopy.create}</h1>
      <AttendanceForm employeeSuggestion={employeeSuggestion} />
    </div>
  );
}
