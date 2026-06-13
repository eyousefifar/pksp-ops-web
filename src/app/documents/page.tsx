import { DocumentsListScreen } from "@/domains/documents";

type DocumentsPageProps = {
  searchParams?: Promise<{
    view?: string;
    query?: string;
    category?: string;
    archiveState?: string;
    owner?: string;
    folder?: string;
    tag?: string;
    classification?: string;
    retentionFrom?: string;
    retentionTo?: string;
    sortBy?: string;
    sortDir?: string;
  }>;
};

export default async function DocumentsPage({ searchParams }: DocumentsPageProps) {
  const params = await searchParams;

  return (
    <DocumentsListScreen
      filters={{
        view: params?.view,
        query: params?.query,
        category: params?.category,
        archiveState: params?.archiveState,
        owner: params?.owner,
        folder: params?.folder,
        tag: params?.tag,
        classification: params?.classification,
        retentionFrom: params?.retentionFrom,
        retentionTo: params?.retentionTo,
        sortBy: params?.sortBy,
        sortDir: params?.sortDir,
      }}
    />
  );
}
