import { LeadListScreen } from "@/domains/crm/screens/lead-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    status?: string;
    utm_source?: string;
    source?: string;
    search?: string;
    page?: string;
    sort?: string;
  }>;
}

export default async function LeadsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>}>
      <LeadListScreen
        status={params.status}
        // QA-040: accept old source URLs, but keep the app and ERPNext contract on utm_source.
        utmSource={params.utm_source ?? params.source}
        search={params.search}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
