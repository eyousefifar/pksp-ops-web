import { LeaveDetailScreen } from "@/domains/hr/screens/leave-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function LeaveDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <LeaveDetailScreen name={decodeURIComponent(name)} />;
}
