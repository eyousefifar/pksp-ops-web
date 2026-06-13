import "server-only";
import { buildDocumentCommentCreatePayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentCommentCreateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type AddDocumentCommentOptions = {
  comment: Extract<DocumentCommentCreateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function addDocumentComment({ comment, sessionId }: AddDocumentCommentOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.addComment, buildDocumentCommentCreatePayload(comment));
}
