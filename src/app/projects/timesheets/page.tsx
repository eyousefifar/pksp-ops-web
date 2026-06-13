import { TimesheetListScreen } from "@/domains/projects/screens/timesheet-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ employee?: string; status?: string; project?: string; page?: string; sort?: string }>;
}

export default async function TimesheetsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>
      }
    >
      <TimesheetListScreen
        employee={params.employee}
        status={params.status}
        parentProject={params.project}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
