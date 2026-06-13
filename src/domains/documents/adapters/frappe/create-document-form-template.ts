import "server-only";
import {
  buildDocumentFormTemplateCreatePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentFormTemplateCreateRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type CreateDocumentFormTemplateOptions = {
  template: Extract<DocumentFormTemplateCreateRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function createDocumentFormTemplate({ template, sessionId }: CreateDocumentFormTemplateOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.createFormTemplate, buildDocumentFormTemplateCreatePayload(template));
}
