import "server-only";
import { z } from "zod";
import { buildDocumentDownloadPayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { documentDownloadUrlSchema } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type FetchDocumentDownloadUrlOptions = {
  name: string;
  version?: string | null;
  sessionId?: string;
};

export async function fetchDocumentDownloadUrl({ name, version, sessionId }: FetchDocumentDownloadUrlOptions): Promise<string> {
  const client = createFrappeClient({ sessionId });
  const response = await client.callMethod<unknown>(
    documentsFrappeMethods.getDownloadUrl,
    buildDocumentDownloadPayload({ name, version }),
  );

  return documentDownloadUrlSchema.parse(response).url;
}

export function assertSafeDocumentDownloadUrl(url: string, frappeBaseUrl: string): string {
  const parsed = z.string().min(1).parse(url).trim();

  if (parsed.startsWith("//")) {
    throw new Error("Document download URL must stay on the configured ERPNext origin.");
  }

  if (parsed.startsWith("/")) {
    return parsed;
  }

  const target = new URL(parsed);
  const base = new URL(frappeBaseUrl);

  if (target.origin !== base.origin) {
    throw new Error("Document download URL must stay on the configured ERPNext origin.");
  }

  return target.toString();
}
