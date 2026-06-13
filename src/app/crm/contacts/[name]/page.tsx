import { ContactDetailScreen } from "@/domains/crm/screens/contact-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ContactDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <ContactDetailScreen name={decodeURIComponent(name)} />;
}
