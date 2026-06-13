import { TaskListScreen } from "@/domains/tasks/screens/task-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; allocated_to?: string; page?: string; sort?: string }>;
}

export default async function TasksPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>}>
      <TaskListScreen
        status={params.status}
        allocatedTo={params.allocated_to}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
