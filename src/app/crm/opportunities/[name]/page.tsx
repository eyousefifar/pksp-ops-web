import { OpportunityDetailScreen } from "@/domains/crm/screens/opportunity-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function OpportunityDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <OpportunityDetailScreen name={decodeURIComponent(name)} />;
}
