import { TaskDetailScreen } from "@/domains/tasks/screens/task-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function TaskDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <TaskDetailScreen name={decodeURIComponent(name)} />;
}
