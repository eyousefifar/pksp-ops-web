import { ProjectTaskCreateScreen } from "@/domains/projects/screens/project-task-create-screen";

interface PageProps {
  searchParams: Promise<{ project?: string }>;
}

export default async function ProjectTaskNewPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return <ProjectTaskCreateScreen defaultProject={params.project} />;
}
