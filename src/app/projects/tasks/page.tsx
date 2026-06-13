import { ProjectTaskListScreen } from "@/domains/projects/screens/project-task-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ project?: string; status?: string; page?: string; sort?: string }>;
}

export default async function ProjectTasksPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>
      }
    >
      <ProjectTaskListScreen
        project={params.project}
        status={params.status}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
