import "server-only";
import { fetchDocumentDetail } from "@/domains/documents/adapters/frappe/fetch-document-detail";
import { buildDocumentDetailFixture } from "@/domains/documents/fixtures/documents-fixture";
import type { DocumentDetail } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";

export async function getDocumentDetail(name: string): Promise<DocumentDetail | null> {
  const config = getFrappeRuntimeConfig();

  if (config.status === "disabled") {
    return buildDocumentDetailFixture(name);
  }

  try {
    const session = await readAuthSession();
    return await fetchDocumentDetail({ name, sessionId: session?.sid });
  } catch {
    return null;
  }
}
