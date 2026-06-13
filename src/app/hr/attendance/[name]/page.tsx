import { AttendanceDetailScreen } from "@/domains/hr-attendance/screens/attendance-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function AttendanceDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <AttendanceDetailScreen name={decodeURIComponent(name)} />;
}
