import { ProjectDetailScreen } from "@/domains/projects/screens/project-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <ProjectDetailScreen name={decodeURIComponent(name)} />;
}
