import { beforeEach, describe, expect, it, vi } from "vitest";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";
import { getLettersList } from "./get-letters-list";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getLettersList", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "pksp.e2e@example.com",
      fullName: "PKSP E2E",
      issuedAt: "2026-06-11T00:00:00.000Z",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      request,
    } as unknown as ReturnType<typeof createFrappeClient>);
    request.mockResolvedValue({ data: [] });
  });

  it("serializes multiple ERPNext filters as one filters param", async () => {
    await getLettersList({ status: "Registered", letter_type: "Incoming" });

    const [path] = request.mock.calls[0] as [string];
    const url = new URL(`http://localhost${path}`);
    const filters = url.searchParams.getAll("filters");
    expect(filters).toHaveLength(1);
    expect(JSON.parse(filters[0])).toEqual([
      ["status", "=", "Registered"],
      ["letter_type", "=", "Incoming"],
    ]);
  });
});
