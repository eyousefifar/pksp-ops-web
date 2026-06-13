import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { authSessionSchema, type AuthSession } from "@/lib/auth/model";

const algorithm = "aes-256-gcm";
const encoding = "base64url";

export function sealSession(session: AuthSession, secret: string): string {
  const iv = randomBytes(12);
  const key = deriveKey(secret);
  const cipher = createCipheriv(algorithm, key, iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [iv.toString(encoding), tag.toString(encoding), ciphertext.toString(encoding)].join(".");
}

export function openSealedSession(value: string, secret: string): AuthSession | null {
  const [ivValue, tagValue, ciphertextValue] = value.split(".");
  if (!ivValue || !tagValue || !ciphertextValue) {
    return null;
  }

  try {
    const key = deriveKey(secret);
    const decipher = createDecipheriv(algorithm, key, Buffer.from(ivValue, encoding));
    decipher.setAuthTag(Buffer.from(tagValue, encoding));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(ciphertextValue, encoding)),
      decipher.final(),
    ]).toString("utf8");

    return authSessionSchema.parse(JSON.parse(plaintext) as unknown);
  } catch {
    return null;
  }
}

function deriveKey(secret: string) {
  return createHash("sha256").update(secret).digest();
}
