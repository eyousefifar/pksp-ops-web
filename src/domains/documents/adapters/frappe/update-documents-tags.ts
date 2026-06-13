import "server-only";
import { buildDocumentsTagsPayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import {
  documentsTagsResponseSchema,
  type DocumentsTagsResponse,
  type DocumentsTagsUpdate,
} from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type UpdateDocumentsTagsOptions = {
  tagsUpdate: Extract<DocumentsTagsUpdate, { status: "ok" }>;
  sessionId?: string;
};

export async function updateDocumentsTags({ tagsUpdate, sessionId }: UpdateDocumentsTagsOptions): Promise<DocumentsTagsResponse> {
  const client = createFrappeClient({ sessionId });

  const raw = await client.callMethod<unknown>(documentsFrappeMethods.bulkUpdateTags, buildDocumentsTagsPayload(tagsUpdate));

  return documentsTagsResponseSchema.parse(raw);
}
