import { LetterPrintScreen } from "@/domains/correspondence/workflow/screens/letter-print-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function LetterPrintPage({ params }: PageProps) {
  const { name } = await params;
  return <LetterPrintScreen name={decodeURIComponent(name)} />;
}
