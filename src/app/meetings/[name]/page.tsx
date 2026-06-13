import { MeetingDetailScreen } from "@/domains/meetings/screens/meeting-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function MeetingDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <MeetingDetailScreen name={decodeURIComponent(name)} />;
}
