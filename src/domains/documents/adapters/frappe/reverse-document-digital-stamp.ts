import "server-only";
import {
  buildDocumentDigitalStampReversePayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import type { DocumentDigitalStampReverseRequest } from "@/domains/documents/model";
import { createFrappeClient } from "@/lib/frappe/client";

type ReverseDocumentDigitalStampOptions = {
  stamp: Extract<DocumentDigitalStampReverseRequest, { status: "ok" }>;
  sessionId?: string;
};

export async function reverseDocumentDigitalStamp({ stamp, sessionId }: ReverseDocumentDigitalStampOptions) {
  const client = createFrappeClient({ sessionId });

  await client.callMethod(documentsFrappeMethods.reverseDigitalStamp, buildDocumentDigitalStampReversePayload(stamp));
}
