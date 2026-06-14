import { createHash } from "node:crypto";
import { signatureDataUrlSchema } from "@/domains/correspondence/workflow/model";

const maxSignatureBytes = 300_000;
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export type ValidatedSignature = {
  buffer: Buffer;
  sha256: string;
  sizeBytes: number;
};

export function validateSignatureDataUrl(value: string | null | undefined): ValidatedSignature {
  const parsed = signatureDataUrlSchema.parse(value ?? "");
  const base64 = parsed.replace(/^data:image\/png;base64,/, "");
  const buffer = Buffer.from(base64, "base64");

  if (buffer.length === 0 || buffer.length > maxSignatureBytes) {
    throw new Error("حجم امضا نامعتبر است.");
  }

  if (!buffer.subarray(0, pngSignature.length).equals(pngSignature)) {
    throw new Error("فایل امضا باید PNG معتبر باشد.");
  }

  return {
    buffer,
    sha256: createHash("sha256").update(buffer).digest("hex"),
    sizeBytes: buffer.length,
  };
}

export function signatureBufferToDataUrl(buffer: Buffer | Uint8Array) {
  return `data:image/png;base64,${Buffer.from(buffer).toString("base64")}`;
}
