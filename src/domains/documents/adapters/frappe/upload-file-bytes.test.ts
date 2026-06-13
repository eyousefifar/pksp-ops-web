import { describe, expect, it, vi } from "vitest";
import { readFrappeUploadBytes } from "@/domains/documents/adapters/frappe/upload-file-bytes";

describe("readFrappeUploadBytes", () => {
  it("preserves normal binary PNG bytes", async () => {
    const file = uploadFile(minimalPngBuffer());

    expect(Buffer.from(await readFrappeUploadBytes(file)).subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  });

  it("repairs PNG bytes that were textified through a legacy single-byte decoder", async () => {
    const file = uploadFile(Buffer.from("e280b0504e470d0a1a0a", "hex"));

    expect(Buffer.from(await readFrappeUploadBytes(file)).subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  });

  it("leaves ordinary text-like payloads unchanged", async () => {
    const file = uploadFile(Buffer.from("plain text", "utf8"));

    expect(Buffer.from(await readFrappeUploadBytes(file)).toString("utf8")).toBe("plain text");
  });
});

function uploadFile(bytes: Buffer): File {
  return {
    type: "image/png",
    arrayBuffer: vi.fn(async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)),
  } as unknown as File;
}

function minimalPngBuffer() {
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
    "base64",
  );
}
