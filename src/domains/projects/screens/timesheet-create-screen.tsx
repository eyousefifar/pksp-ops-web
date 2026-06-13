import { TimesheetForm } from "../components/timesheet-form";
import { projectsCopy } from "../copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

interface TimesheetCreateScreenProps {
  defaultProject?: string;
}

export async function TimesheetCreateScreen({ defaultProject }: TimesheetCreateScreenProps) {
  const linkOptions = await getLinkFieldOptionsMap({
    employees: { doctype: "Employee", labelField: "employee_name", limit: 50 },
    projects: { doctype: "Project", labelField: "project_name", limit: 50, orderBy: "modified desc" },
    companies: { doctype: "Company" },
    customers: { doctype: "Customer", labelField: "customer_name", limit: 50 },
    currencies: { doctype: "Currency" },
    activityTypes: { doctype: "Activity Type" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{projectsCopy.timesheet.create}</h1>
      <TimesheetForm
        initialData={defaultProject ? { parent_project: defaultProject } : undefined}
        linkOptions={linkOptions}
      />
    </div>
  );
}
