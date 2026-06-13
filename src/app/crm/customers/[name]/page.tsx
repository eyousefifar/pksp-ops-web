import { CustomerDetailScreen } from "@/domains/crm/screens/customer-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function CustomerDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <CustomerDetailScreen name={decodeURIComponent(name)} />;
}
