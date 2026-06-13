import "server-only";
import {
  buildDocumentFormTemplateRetirePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentFormTemplateRetireRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type RetireDocumentFormTemplateOptions = {
  template: Extract<DocumentFormTemplateRetireRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function retireDocumentFormTemplate({ template, sessionId }: RetireDocumentFormTemplateOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.retireFormTemplate, buildDocumentFormTemplateRetirePayload(template));
}
