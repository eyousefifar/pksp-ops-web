import { TaskForm } from "../components/task-form";
import { taskCopy } from "../copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export async function TaskCreateScreen() {
  const options = await getLinkFieldOptionsMap({
    users: { doctype: "User", labelField: "full_name" },
    projects: { doctype: "Project", labelField: "project_name", limit: 50, orderBy: "modified desc" },
    tasks: { doctype: "Task", labelField: "subject", limit: 50, orderBy: "modified desc" },
    leads: { doctype: "Lead", labelField: "lead_name", limit: 50, orderBy: "modified desc" },
    opportunities: { doctype: "Opportunity", labelField: "customer_name", limit: 50, orderBy: "modified desc" },
    customers: { doctype: "Customer", labelField: "customer_name", limit: 50, orderBy: "modified desc" },
    contacts: { doctype: "Contact", labelField: "full_name", limit: 50, orderBy: "modified desc" },
    timesheets: { doctype: "Timesheet", limit: 50, orderBy: "modified desc" },
  });
  const linkOptions = {
    users: options.users,
    referenceNames: {
      Project: options.projects,
      Task: options.tasks,
      Lead: options.leads,
      Opportunity: options.opportunities,
      Customer: options.customers,
      Contact: options.contacts,
      Timesheet: options.timesheets,
    },
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{taskCopy.create}</h1>
      <TaskForm linkOptions={linkOptions} />
    </div>
  );
}
