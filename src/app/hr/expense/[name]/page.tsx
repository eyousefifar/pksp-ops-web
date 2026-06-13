import { ExpenseDetailScreen } from "@/domains/hr-expense/screens/expense-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ExpenseDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <ExpenseDetailScreen name={decodeURIComponent(name)} />;
}
