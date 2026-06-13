import { OpportunityListScreen } from "@/domains/crm/screens/opportunity-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; salesStage?: string; search?: string; page?: string; sort?: string }>;
}

export default async function OpportunitiesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>}>
      <OpportunityListScreen
        status={params.status}
        salesStage={params.salesStage}
        search={params.search}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
