import { LeadDetailScreen } from "@/domains/crm/screens/lead-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function LeadDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <LeadDetailScreen name={decodeURIComponent(name)} />;
}
