import { beforeEach, describe, expect, it, vi } from "vitest";
import { batchUploadDocuments } from "@/domains/documents/adapters/frappe/batch-upload-documents";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("batchUploadDocuments", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("submits batch metadata and multiple files through the user-scoped ERPNext method", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      batch_id: "BATCH-001",
      accepted_count: 2,
      failed_count: 0,
      items: [
        { file_name: "scan-001.pdf", document_name: "DOC-0100", status: "accepted" },
        { file_name: "scan-002.jpg", document_name: "DOC-0101", status: "accepted" },
      ],
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    const firstUpload = pngUploadFile("scan-001.png");
    const secondUpload = pngUploadFile("scan-002.png");
    const firstFile = firstUpload.file;
    const secondFile = secondUpload.file;

    const result = await batchUploadDocuments({
      upload: {
        status: "ok",
        titlePrefix: "اسکن کمیته خرید",
        namingMode: "file_name",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        project: null,
        folder: "جلسات / خرید",
        classification: "داخلی",
        tags: ["اسکن", "خرید"],
        description: "ورود گروهی اسکن‌ها",
        relatedRecord: "MEET-0004",
        impactNote: null,
        reason: "ثبت اسکن‌های دریافتی",
        files: [
          { fileName: firstFile.name, fileSize: firstFile.size, extension: "png" },
          { fileName: secondFile.name, fileSize: secondFile.size, extension: "png" },
        ],
      },
      files: [firstFile, secondFile],
      sessionId: "session-123456",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledOnce();
    const [method, body] = callMethod.mock.calls[0] as [string, FormData];
    expect(method).toBe(documentsFrappeMethods.batchUpload);
    expect(JSON.parse(body.get("metadata")?.toString() ?? "{}")).toMatchObject({
      title_prefix: "اسکن کمیته خرید",
      naming_mode: "file_name",
      metadata: {
        title: "اسکن کمیته خرید",
        category: "meeting",
        folder: "جلسات / خرید",
        classification: "داخلی",
      },
      reason: "ثبت اسکن‌های دریافتی",
    });
    const outgoingFiles = body.getAll("files") as File[];
    expect(outgoingFiles).toHaveLength(2);
    expect(outgoingFiles.map((file) => file.name)).toEqual(["scan-001.png", "scan-002.png"]);
    expect(outgoingFiles.map((file) => file.type)).toEqual(["image/png", "image/png"]);
    expect(firstUpload.arrayBuffer).toHaveBeenCalledOnce();
    expect(secondUpload.arrayBuffer).toHaveBeenCalledOnce();
    expect(result).toEqual({
      batchId: "BATCH-001",
      acceptedCount: 2,
      failedCount: 0,
      reportHref: null,
      items: [
        { fileName: "scan-001.pdf", documentName: "DOC-0100", title: null, status: "accepted", message: null },
        { fileName: "scan-002.jpg", documentName: "DOC-0101", title: null, status: "accepted", message: null },
      ],
    });
  });
});

function pngUploadFile(name: string) {
  const bytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
    "base64",
  );
  const file = new File([bytes], name, { type: "image/png" });
  const arrayBuffer = vi.fn(async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));

  Object.defineProperty(file, "arrayBuffer", { value: arrayBuffer });

  return { file, arrayBuffer };
}
