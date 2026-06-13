import { beforeEach, describe, expect, it, vi } from "vitest";
import { createContact } from "./create-contact";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Contact write adapter", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "QA Contact" } });
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "pksp.e2e@example.com",
      fullName: "PKSP E2E",
      issuedAt: "2026-06-11T00:00:00.000Z",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      request,
    } as unknown as ReturnType<typeof createFrappeClient>);
  });

  it("posts ERPNext child rows instead of read-only contact summary fields", async () => {
    await createContact({
      first_name: "QA",
      email_id: "qa-contact@example.com",
      phone: "02112345678",
      mobile_no: "09129876543",
    });

    expect(request).toHaveBeenCalledWith("/api/resource/Contact", {
      method: "POST",
      body: {
        first_name: "QA",
        email_ids: [{ email_id: "qa-contact@example.com", is_primary: 1 }],
        phone_nos: [
          { phone: "02112345678", is_primary_phone: 1, is_primary_mobile_no: 0 },
          { phone: "09129876543", is_primary_phone: 0, is_primary_mobile_no: 1 },
        ],
      },
    });
  });
});
