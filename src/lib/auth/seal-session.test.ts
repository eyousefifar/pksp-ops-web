import { describe, expect, it } from "vitest";
import { openSealedSession, sealSession } from "@/lib/auth/seal-session";
import type { AuthSession } from "@/lib/auth/model";

const session: AuthSession = {
  sid: "session-123456",
  user: "user@example.com",
  fullName: "کاربر تست",
  issuedAt: "2026-06-02T12:00:00.000Z",
};

describe("sealed auth session", () => {
  it("round-trips an encrypted session", () => {
    const sealed = sealSession(session, "a-secret-with-enough-length");

    expect(sealed).not.toContain(session.sid);
    expect(openSealedSession(sealed, "a-secret-with-enough-length")).toEqual(session);
  });

  it("rejects sessions opened with the wrong secret", () => {
    const sealed = sealSession(session, "a-secret-with-enough-length");

    expect(openSealedSession(sealed, "a-different-secret")).toBeNull();
  });
});
