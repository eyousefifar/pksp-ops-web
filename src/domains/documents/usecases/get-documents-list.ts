import "server-only";
import { fetchDocumentsList } from "@/domains/documents/adapters/frappe/fetch-documents-list";
import { buildDocumentsFixture } from "@/domains/documents/fixtures/documents-fixture";
import { normalizeDocumentsListFilters, type DocumentsList, type RawDocumentsListFilters } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";

export async function getDocumentsList(filters: RawDocumentsListFilters = {}): Promise<DocumentsList> {
  const normalizedFilters = normalizeDocumentsListFilters(filters);
  const config = getFrappeRuntimeConfig();

  if (config.status === "disabled") {
    return buildDocumentsFixture(normalizedFilters);
  }

  try {
    const session = await readAuthSession();
    return await fetchDocumentsList({ sessionId: session?.sid, filters: normalizedFilters });
  } catch {
    return buildDocumentsFixture(normalizedFilters);
  }
}
