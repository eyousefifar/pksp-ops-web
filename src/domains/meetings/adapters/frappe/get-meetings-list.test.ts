import { beforeEach, describe, expect, it, vi } from "vitest";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";
import { getMeetingsList } from "./get-meetings-list";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getMeetingsList", () => {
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
    await getMeetingsList({
      status: "Open",
      category: "Event",
      limit: 20,
      offset: 40,
      sort: "subject_asc",
    });

    const [path] = request.mock.calls[0] as [string];
    const url = new URL(`http://localhost${path}`);
    const filters = url.searchParams.getAll("filters");
    expect(filters).toHaveLength(1);
    expect(JSON.parse(filters[0])).toEqual([
      ["status", "=", "Open"],
      ["event_category", "=", "Event"],
    ]);
    expect(url.searchParams.get("limit_start")).toBe("40");
    expect(url.searchParams.get("limit_page_length")).toBe("20");
    expect(url.searchParams.get("order_by")).toBe("subject asc");
  });

  it("falls back to a safe ERPNext order when sort is unsupported", async () => {
    await getMeetingsList({ sort: "starts_on desc; drop table" });

    const [path] = request.mock.calls[0] as [string];
    const url = new URL(`http://localhost${path}`);
    expect(url.searchParams.get("order_by")).toBe("starts_on desc");
  });
});
