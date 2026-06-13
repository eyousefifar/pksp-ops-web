import { ProjectListScreen } from "@/domains/projects/screens/project-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; customer?: string; page?: string; sort?: string }>;
}

export default async function ProjectsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>
      }
    >
      <ProjectListScreen
        status={params.status}
        customer={params.customer}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
