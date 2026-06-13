import { TimesheetDetailScreen } from "@/domains/projects/screens/timesheet-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function TimesheetDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <TimesheetDetailScreen name={decodeURIComponent(name)} />;
}
