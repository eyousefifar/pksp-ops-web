import { AttendanceListScreen } from "@/domains/hr-attendance/screens/attendance-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    status?: string;
    employee?: string;
    date_from?: string;
    date_to?: string;
    page?: string;
    sort?: string;
  }>;
}

export default async function AttendancePage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>
      }
    >
      <AttendanceListScreen
        status={params.status}
        employee={params.employee}
        dateFrom={params.date_from}
        dateTo={params.date_to}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
