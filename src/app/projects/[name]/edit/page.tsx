import { ProjectForm } from "@/domains/projects/components/project-form";
import { getProjectDetail } from "@/domains/projects/adapters/frappe/get-project-detail";
import { projectSchema } from "@/domains/projects/model";
import { notFound } from "next/navigation";
import { projectsCopy } from "@/domains/projects/copy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ProjectEditPage({ params }: PageProps) {
  const { name } = await params;
  let project = null;

  try {
    const raw = await getProjectDetail(decodeURIComponent(name));
    project = projectSchema.parse((raw as { data: unknown }).data);
  } catch {
    notFound();
  }

  if (!project) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{projectsCopy.project.edit}</h1>
      <ProjectForm
        initialData={{
          name: project.name,
          project_name: project.project_name,
          status: project.status,
          project_type: project.project_type || "",
          expected_start_date: project.expected_start_date || "",
          expected_end_date: project.expected_end_date || "",
          estimated_costing: project.estimated_costing,
          company: project.company,
          department: project.department || "",
          customer: project.customer || "",
          priority: project.priority || "",
          notes: project.notes || "",
        }}
      />
    </div>
  );
}
