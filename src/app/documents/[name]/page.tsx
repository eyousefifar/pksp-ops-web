import { DocumentsDetailScreen } from "@/domains/documents";

type DocumentDetailPageProps = {
  params: Promise<{
    name: string;
  }>;
};

export default async function DocumentDetailPage({ params }: DocumentDetailPageProps) {
  const { name } = await params;

  return <DocumentsDetailScreen name={decodeURIComponent(name)} />;
}
