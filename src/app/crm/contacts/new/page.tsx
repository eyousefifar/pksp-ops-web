import { ContactCreateScreen } from "@/domains/crm/screens/contact-create-screen";

interface PageProps {
  searchParams: Promise<{ linkDoctype?: string; linkName?: string }>;
}

export default async function ContactCreatePage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <ContactCreateScreen linkDoctype={params.linkDoctype} linkName={params.linkName} />
  );
}
