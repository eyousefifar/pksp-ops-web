"use server";

import { revalidatePath } from "next/cache";
import { createDocument } from "@/domains/documents/adapters/frappe/create-document";
import { documentsCopy } from "@/domains/documents/copy";
import { validateDocumentCreateInput } from "@/domains/documents/model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentCreateActionState = {
  status: "idle" | "success" | "error";
  messageFa?: string;
  documentName?: string;
  documentHref?: string;
};

export async function createDocumentAction(
  _state: DocumentCreateActionState,
  formData: FormData,
): Promise<DocumentCreateActionState> {
  const validation = validateDocumentCreateInput({
    title: formData.get("title")?.toString(),
    category: formData.get("category")?.toString(),
    owner: formData.get("owner")?.toString(),
    department: formData.get("department")?.toString(),
    project: formData.get("project")?.toString(),
    folder: formData.get("folder")?.toString(),
    classification: formData.get("classification")?.toString(),
    tagsText: formData.get("tagsText")?.toString(),
    description: formData.get("description")?.toString(),
    relatedRecord: formData.get("relatedRecord")?.toString(),
    impactNote: formData.get("impactNote")?.toString(),
  });

  if (validation.status === "error") {
    return { status: "error", messageFa: validation.messageFa };
  }

  const config = getFrappeRuntimeConfig();
  if (config.status === "disabled") {
    return { status: "error", messageFa: documentsCopy.create.erpDisabled };
  }

  const session = await readAuthSession();
  if (!session?.sid) {
    return { status: "error", messageFa: documentsCopy.create.loginRequired };
  }

  try {
    const created = await createDocument({ document: validation, sessionId: session.sid });
    revalidatePath("/documents");
    revalidatePath(`/documents/${created.name}`);
    return {
      status: "success",
      messageFa: documentsCopy.create.success,
      documentName: created.name,
      documentHref: `/documents/${encodeURIComponent(created.name)}`,
    };
  } catch (error) {
    return { status: "error", messageFa: toSafeFrappeError(error).messageFa };
  }
}
