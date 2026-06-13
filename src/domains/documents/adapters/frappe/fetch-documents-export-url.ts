import "server-only";
import { z } from "zod";
import { buildDocumentsExportPayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { documentExportUrlSchema, type DocumentsExportFormat, type DocumentsListFilters } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type FetchDocumentsExportUrlOptions = {
  sessionId?: string;
  filters?: DocumentsListFilters;
  format?: DocumentsExportFormat;
  names?: string[];
};

export async function fetchDocumentsExportUrl({
  sessionId,
  filters = {},
  format = "csv",
  names = [],
}: FetchDocumentsExportUrlOptions = {}): Promise<string> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(
    documentsFrappeMethods.exportDocuments,
    buildDocumentsExportPayload({ filters, format, names }),
  );

  return documentExportUrlSchema.parse(response).url;
}

export function assertSafeDocumentsExportUrl(url: string, frappeBaseUrl: string): string {
  const parsed = z.string().min(1).parse(url).trim();

  if (parsed.startsWith("//")) {
    throw new Error("Documents export URL must stay on the configured ERPNext origin.");
  }

  if (parsed.startsWith("/")) {
    return parsed;
  }

  const target = new URL(parsed);
  const base = new URL(frappeBaseUrl);

  if (target.origin !== base.origin) {
    throw new Error("Documents export URL must stay on the configured ERPNext origin.");
  }

  return target.toString();
}
