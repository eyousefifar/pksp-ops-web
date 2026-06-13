import { ProjectTaskForm } from "../components/project-task-form";
import { projectsCopy } from "../copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

interface ProjectTaskCreateScreenProps {
  defaultProject?: string;
}

export async function ProjectTaskCreateScreen({ defaultProject }: ProjectTaskCreateScreenProps) {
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
      <h1 className="mb-6 text-xl font-semibold">{projectsCopy.task.create}</h1>
      <ProjectTaskForm
        initialData={defaultProject ? { project: defaultProject } : undefined}
        linkOptions={linkOptions}
      />
    </div>
  );
}
