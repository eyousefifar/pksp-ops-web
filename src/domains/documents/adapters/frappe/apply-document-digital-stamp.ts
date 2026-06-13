import "server-only";
import {
  buildDocumentDigitalStampApplyPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentDigitalStampApplyRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type ApplyDocumentDigitalStampOptions = {
  stamp: Extract<DocumentDigitalStampApplyRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function applyDocumentDigitalStamp({ stamp, sessionId }: ApplyDocumentDigitalStampOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.applyDigitalStamp, buildDocumentDigitalStampApplyPayload(stamp));
}
