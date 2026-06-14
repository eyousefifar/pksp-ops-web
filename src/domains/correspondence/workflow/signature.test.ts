import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { signatureBufferToDataUrl, validateSignatureDataUrl } from "@/domains/correspondence/workflow/signature";

const pngBytes = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
  "base64",
);

describe("workflow signature validation", () => {
  it("accepts PNG data URLs and stores deterministic image metadata", () => {
    const dataUrl = signatureBufferToDataUrl(pngBytes);
    const result = validateSignatureDataUrl(dataUrl);

    expect(result.buffer.equals(pngBytes)).toBe(true);
    expect(result.sizeBytes).toBe(pngBytes.length);
    expect(result.sha256).toBe(createHash("sha256").update(pngBytes).digest("hex"));
  });

  it("rejects non-PNG data URLs", () => {
    expect(() => validateSignatureDataUrl("data:image/jpeg;base64,abcd")).toThrow();
  });

  it("rejects payloads that declare PNG but do not contain PNG bytes", () => {
    expect(() => validateSignatureDataUrl("data:image/png;base64,abcd")).toThrow("فایل امضا باید PNG معتبر باشد.");
  });

  it("rejects oversized signature images", () => {
    const oversized = Buffer.concat([pngBytes.subarray(0, 8), Buffer.alloc(300_000)]);

    expect(() => validateSignatureDataUrl(signatureBufferToDataUrl(oversized))).toThrow("حجم امضا نامعتبر است.");
  });
});
