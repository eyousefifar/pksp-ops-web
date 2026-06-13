import { documentDetailSchema, type DocumentDetail } from "@/domains/documents/model";

export function parseDocumentDetail(value: unknown) {
  return normalizeDocumentDetailProxyHrefs(documentDetailSchema.parse(value));
}

export function buildDocumentVersionProxyHref({
  documentName,
  version,
  kind,
}: {
  documentName: string;
  version: string;
  kind: "download" | "preview";
}) {
  const path = `/api/documents/${encodeURIComponent(documentName)}/${kind}`;
  const params = new URLSearchParams();
  if (version) {
    params.set("version", version);
  }

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

function normalizeDocumentDetailProxyHrefs(detail: DocumentDetail): DocumentDetail {
  return {
    ...detail,
    document: {
      ...detail.document,
      versions: detail.document.versions.map((version) => ({
        ...version,
        previewHref: version.previewHref
          ? buildDocumentVersionProxyHref({
              documentName: detail.document.name,
              version: version.version,
              kind: "preview",
            })
          : null,
        downloadHref: version.downloadHref
          ? buildDocumentVersionProxyHref({
              documentName: detail.document.name,
              version: version.version,
              kind: "download",
            })
          : null,
      })),
    },
  };
}
