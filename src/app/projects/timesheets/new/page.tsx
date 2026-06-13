import { TimesheetCreateScreen } from "@/domains/projects/screens/timesheet-create-screen";

interface PageProps {
  searchParams: Promise<{ project?: string }>;
}

export default async function TimesheetNewPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return <TimesheetCreateScreen defaultProject={params.project} />;
}
