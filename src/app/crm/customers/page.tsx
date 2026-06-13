import { CustomerListScreen } from "@/domains/crm/screens/customer-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    customerType?: string;
    territory?: string;
    search?: string;
    page?: string;
    sort?: string;
  }>;
}

export default async function CustomersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>}>
      <CustomerListScreen
        customerType={params.customerType}
        territory={params.territory}
        search={params.search}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
