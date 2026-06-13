import { ProjectTaskDetailScreen } from "@/domains/projects/screens/project-task-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ProjectTaskDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <ProjectTaskDetailScreen name={decodeURIComponent(name)} />;
}
