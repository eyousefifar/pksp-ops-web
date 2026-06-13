import { ExpenseListScreen } from "@/domains/hr-expense/screens/expense-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; employee?: string; page?: string; sort?: string }>;
}

export default async function ExpensePage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>
      }
    >
      <ExpenseListScreen
        status={params.status}
        employee={params.employee}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
