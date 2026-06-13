import { CorrespondenceListScreen } from "@/domains/correspondence/screens/correspondence-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; letter_type?: string; page?: string; sort?: string }>;
}

export default async function CorrespondencePage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>}>
      <CorrespondenceListScreen
        status={params.status}
        letterType={params.letter_type}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
