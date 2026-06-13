import "server-only";
import { z } from "zod";
import { buildDocumentPreviewPayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { documentPreviewUrlSchema } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type FetchDocumentPreviewUrlOptions = {
  name: string;
  version?: string | null;
  sessionId?: string;
};

export async function fetchDocumentPreviewUrl({ name, version, sessionId }: FetchDocumentPreviewUrlOptions): Promise<string> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(
    documentsFrappeMethods.getPreviewUrl,
    buildDocumentPreviewPayload({ name, version }),
  );

  return documentPreviewUrlSchema.parse(response).url;
}

export function assertSafeDocumentPreviewUrl(url: string, frappeBaseUrl: string): string {
  const parsed = z.string().min(1).parse(url).trim();

  if (parsed.startsWith("//")) {
    throw new Error("Document preview URL must stay on the configured ERPNext origin.");
  }

  if (parsed.startsWith("/")) {
    return parsed;
  }

  const target = new URL(parsed);
  const base = new URL(frappeBaseUrl);

  if (target.origin !== base.origin) {
    throw new Error("Document preview URL must stay on the configured ERPNext origin.");
  }

  return target.toString();
}
