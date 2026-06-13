import { beforeEach, describe, expect, it, vi } from "vitest";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { uploadDocumentVersion } from "@/domains/documents/adapters/frappe/upload-document-version";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("uploadDocumentVersion", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("uploads a first version and parses ERPNext version metadata", async () => {
    const callMethod = vi.fn().mockResolvedValue({
      name: "DOC-0042-V1",
      version: "v1.0",
      is_current: 1,
      file_name: "quality.pdf",
      uploaded_at: "2026-06-03T11:00:00+03:30",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    const { file, arrayBuffer } = pngUploadFile("quality.png");

    const result = await uploadDocumentVersion({
      upload: {
        status: "ok",
        documentName: "DOC-0042",
        fileName: "quality.png",
        fileSize: file.size,
        extension: "png",
        isFirstVersion: true,
        comment: "نسخه اول",
      },
      file,
      sessionId: "session-123456",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledOnce();
    const [method, body] = callMethod.mock.calls[0] as [string, FormData];
    expect(method).toBe(documentsFrappeMethods.uploadVersion);
    expect(body.get("document_name")).toBe("DOC-0042");
    const uploadFile = body.get("file") as File;
    expect(uploadFile).not.toBe(file);
    expect(uploadFile.name).toBe("quality.png");
    expect(uploadFile.type).toBe("image/png");
    expect(arrayBuffer).toHaveBeenCalledOnce();
    expect(body.get("is_first_version")).toBe("1");
    expect(body.get("comment")).toBe("نسخه اول");
    expect(result).toEqual({
      id: "DOC-0042-V1",
      version: "v1.0",
      isCurrent: true,
      fileName: "quality.pdf",
      uploadedAt: "2026-06-03T11:00:00+03:30",
    });
  });

  it("keeps backwards-compatible empty upload responses as success without metadata", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);
    const file = new File(["pdf"], "quality.pdf", { type: "application/pdf" });

    const result = await uploadDocumentVersion({
      upload: {
        status: "ok",
        documentName: "DOC-0042",
        fileName: "quality.pdf",
        fileSize: file.size,
        extension: "pdf",
        isFirstVersion: false,
      },
      file,
      sessionId: "session-123456",
    });

    const body = callMethod.mock.calls[0]?.[1] as FormData;
    expect(body.get("is_first_version")).toBe("0");
    expect(result).toBeNull();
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
