import "server-only";
import { buildDocumentsListPayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { parseDocumentsList } from "@/domains/documents/adapters/frappe/parse-documents-list";
import type { DocumentsList, DocumentsListFilters } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type FetchDocumentsListOptions = {
  sessionId?: string;
  filters?: DocumentsListFilters;
};

export async function fetchDocumentsList({ sessionId, filters = {} }: FetchDocumentsListOptions = {}): Promise<DocumentsList> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(documentsFrappeMethods.listDocuments, buildDocumentsListPayload(filters));

  return parseDocumentsList(response);
}
