import { OpportunityCreateScreen } from "@/domains/crm/screens/opportunity-create-screen";

interface PageProps {
  searchParams: Promise<{ party?: string; from?: string }>;
}

export default async function OpportunityCreatePage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <OpportunityCreateScreen
      partyName={params.party}
      opportunityFrom={params.from === "Customer" ? "Customer" : "Lead"}
    />
  );
}
