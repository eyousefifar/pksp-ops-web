import { LetterDetailScreen } from "@/domains/correspondence/screens/letter-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function LetterDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <LetterDetailScreen name={decodeURIComponent(name)} />;
}
