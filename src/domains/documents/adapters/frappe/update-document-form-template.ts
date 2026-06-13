import "server-only";
import {
  buildDocumentFormTemplateUpdatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentFormTemplateUpdateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type UpdateDocumentFormTemplateOptions = {
  template: Extract<DocumentFormTemplateUpdateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function updateDocumentFormTemplate({ template, sessionId }: UpdateDocumentFormTemplateOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.updateFormTemplate, buildDocumentFormTemplateUpdatePayload(template));
}
