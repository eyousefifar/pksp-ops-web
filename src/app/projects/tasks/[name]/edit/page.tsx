import { ProjectTaskForm } from "@/domains/projects/components/project-task-form";
import { getProjectTaskDetail } from "@/domains/projects/adapters/frappe/get-project-task-detail";
import { projectTaskSchema } from "@/domains/projects/model";
import { notFound } from "next/navigation";
import { projectsCopy } from "@/domains/projects/copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ProjectTaskEditPage({ params }: PageProps) {
  const { name } = await params;
  let task = null;

  try {
    const raw = await getProjectTaskDetail(decodeURIComponent(name));
    task = projectTaskSchema.parse((raw as { data: unknown }).data);
  } catch {
    notFound();
  }

  if (!task) notFound();
  const linkOptions = await getLinkFieldOptionsMap({
    projects: { doctype: "Project", labelField: "project_name", limit: 50, orderBy: "modified desc" },
    users: { doctype: "User", labelField: "full_name" },
    companies: { doctype: "Company" },
    departments: { doctype: "Department" },
    parentTasks: { doctype: "Task", labelField: "subject", limit: 50, orderBy: "modified desc" },
    taskTypes: { doctype: "Task Type" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{projectsCopy.task.edit}</h1>
      <ProjectTaskForm
        initialData={{
          name: task.name,
          subject: task.subject,
          project: task.project,
          status: task.status,
          priority: task.priority,
          exp_start_date: task.exp_start_date || "",
          exp_end_date: task.exp_end_date || "",
          description: task.description || "",
          completed_by: task.completed_by || "",
          company: task.company || "PKSP",
          department: task.department || "",
          parent_task: task.parent_task || "",
          type: task.type || "",
        }}
        linkOptions={linkOptions}
      />
    </div>
  );
}
