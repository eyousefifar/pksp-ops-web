import { beforeEach, describe, expect, it, vi } from "vitest";
import { createLetter } from "./create-letter";
import { updateLetter } from "./update-letter";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Correspondence write adapters", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "LETTER-26-00006" } });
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

  it("passes plain letter payloads and encodes update names", async () => {
    await createLetter({
      title: "QA Letter",
      letter_type: "Incoming",
      status: "Draft",
      priority: "Normal",
      subject: "Subject",
      body: "Body",
    });
    await updateLetter("LETTER/26 0006", { status: "Registered", priority: "High" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456", requireSession: true });
    expect(request).toHaveBeenNthCalledWith(1, "/api/resource/PKSP%20Correspondence%20Letter", {
      method: "POST",
      body: {
        title: "QA Letter",
        letter_type: "Incoming",
        status: "Draft",
        priority: "Normal",
        subject: "Subject",
        body: "Body",
      },
    });
    expect(request).toHaveBeenNthCalledWith(2, "/api/resource/PKSP%20Correspondence%20Letter/LETTER%2F26%200006", {
      method: "PUT",
      body: { status: "Registered", priority: "High" },
    });
    expect(request.mock.calls.map(([, options]) => options.body).every((body) => typeof body !== "string")).toBe(
      true,
    );
  });
});
