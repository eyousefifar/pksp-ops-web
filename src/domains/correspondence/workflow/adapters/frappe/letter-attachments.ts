import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { toFrappeUploadBlob } from "@/domains/documents/adapters/frappe/upload-file-bytes";

export type LetterAttachment = {
  name: string;
  fileName: string;
  fileUrl: string;
  isPrivate: boolean;
  creation?: string;
};

export async function listLetterAttachments(letterName: string, sessionId: string): Promise<LetterAttachment[]> {
  const client = createFrappeClient({ sessionId, requireSession: true });
  const response = await client.request<{ data: Array<Record<string, unknown>> }>(
    `/api/resource/File?${new URLSearchParams({
      fields: JSON.stringify(["name", "file_name", "file_url", "is_private", "creation"]),
      filters: JSON.stringify([
        ["attached_to_doctype", "=", "PKSP Correspondence Letter"],
        ["attached_to_name", "=", letterName],
      ]),
      order_by: "creation desc",
      limit_page_length: "50",
    }).toString()}`,
    { method: "GET" },
  );

  return (response.data ?? []).map((row) => ({
    name: String(row.name ?? ""),
    fileName: String(row.file_name ?? row.name ?? ""),
    fileUrl: String(row.file_url ?? ""),
    isPrivate: Boolean(row.is_private),
    creation: row.creation ? String(row.creation) : undefined,
  }));
}

export async function uploadLetterAttachment({
  letterName,
  file,
  sessionId,
}: {
  letterName: string;
  file: File;
  sessionId: string;
}) {
  const client = createFrappeClient({ sessionId, requireSession: true });
  const body = new FormData();
  body.set("doctype", "PKSP Correspondence Letter");
  body.set("docname", letterName);
  body.set("is_private", "1");
  body.set("file", await toFrappeUploadBlob(file), file.name);

  return client.callMethod<unknown>("upload_file", body);
}
