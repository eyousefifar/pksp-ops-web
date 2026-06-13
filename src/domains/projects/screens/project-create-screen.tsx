import { ProjectForm } from "../components/project-form";
import { projectsCopy } from "../copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export async function ProjectCreateScreen() {
  const linkOptions = await getLinkFieldOptionsMap({
    projectTypes: { doctype: "Project Type" },
    companies: { doctype: "Company" },
    departments: { doctype: "Department" },
    customers: { doctype: "Customer", labelField: "customer_name", limit: 50 },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{projectsCopy.project.create}</h1>
      <ProjectForm linkOptions={linkOptions} />
    </div>
  );
}
