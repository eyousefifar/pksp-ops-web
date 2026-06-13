import "server-only";
import { buildDocumentCommentResolvePayload, documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentCommentResolveRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type ResolveDocumentCommentOptions = {
  comment: Extract<DocumentCommentResolveRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function resolveDocumentComment({ comment, sessionId }: ResolveDocumentCommentOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.resolveComment, buildDocumentCommentResolvePayload(comment));
}
