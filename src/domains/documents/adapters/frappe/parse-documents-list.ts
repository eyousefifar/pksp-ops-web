import { documentsListSchema } from "@/domains/documents/model";

export function parseDocumentsList(value: unknown) {
  return documentsListSchema.parse(value);
}
