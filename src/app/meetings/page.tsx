import { MeetingListScreen } from "@/domains/meetings/screens/meeting-list-screen";
import { normalizePage } from "@/lib/pagination";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; category?: string; page?: string; sort?: string }>;
}

export default async function MeetingsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>}>
      <MeetingListScreen
        status={params.status}
        category={params.category}
        page={normalizePage(params.page)}
        sort={params.sort}
      />
    </Suspense>
  );
}
