import { ContactListScreen } from "@/domains/crm/screens/contact-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ search?: string; page?: string; sort?: string }>;
}

export default async function ContactsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>}>
      <ContactListScreen search={params.search} page={normalizePage(params.page)} sort={params.sort} />
    </Suspense>
  );
}
