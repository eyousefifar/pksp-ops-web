import { TaskForm } from "@/domains/tasks/components/task-form";
import { getTaskDetail } from "@/domains/tasks/adapters/frappe/get-task-detail";
import { taskSchema } from "@/domains/tasks/model";
import { notFound } from "next/navigation";
import { taskCopy } from "@/domains/tasks/copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function TaskEditPage({ params }: PageProps) {
  const { name } = await params;
  let task: ReturnType<typeof taskSchema.parse> | null = null;

  try {
    const raw = await getTaskDetail(decodeURIComponent(name));
    task = taskSchema.parse(raw);
  } catch {
    notFound();
  }

  if (!task) {
    notFound();
  }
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
      <h1 className="mb-6 text-xl font-semibold">{taskCopy.edit}</h1>
      <TaskForm
        initialData={{
          description: task.description,
          status: task.status,
          priority: task.priority,
          date: task.date ?? "",
          allocated_to: task.allocated_to ?? "",
          reference_type: task.reference_type ?? "",
          reference_name: task.reference_name ?? "",
          name: task.name,
        }}
        linkOptions={linkOptions}
      />
    </div>
  );
}
