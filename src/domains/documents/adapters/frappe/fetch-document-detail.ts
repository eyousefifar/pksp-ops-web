import "server-only";
import { buildDocumentDetailPayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { parseDocumentDetail } from "@/domains/documents/adapters/frappe/parse-document-detail";
import type { DocumentDetail } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type FetchDocumentDetailOptions = {
  name: string;
  sessionId?: string;
};

export async function fetchDocumentDetail({ name, sessionId }: FetchDocumentDetailOptions): Promise<DocumentDetail> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(documentsFrappeMethods.getDocumentDetail, buildDocumentDetailPayload(name));

  return parseDocumentDetail(response);
}
