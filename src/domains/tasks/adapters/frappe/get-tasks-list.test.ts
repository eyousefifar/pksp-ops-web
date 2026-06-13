import { beforeEach, describe, expect, it, vi } from "vitest";
import { getTasksList } from "./get-tasks-list";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getTasksList", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: [] });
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

  it("serializes ToDo filters, pagination, and safe sort", async () => {
    await getTasksList({
      status: "Open",
      allocated_to: "pksp.e2e@example.com",
      limit: 20,
      offset: 40,
      sort: "date_asc",
    });

    const [path, options] = request.mock.calls[0] as [string, { method: string }];
    const url = new URL(`http://localhost${path}`);

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456", requireSession: true });
    expect(options).toEqual({ method: "GET" });
    expect(url.pathname).toBe("/api/resource/ToDo");
    expect(JSON.parse(url.searchParams.get("fields") ?? "[]")).toEqual(
      expect.arrayContaining(["name", "description", "allocated_to", "reference_type", "reference_name"]),
    );
    expect(JSON.parse(url.searchParams.get("filters") ?? "[]")).toEqual([["status", "=", "Open"]]);
    expect(JSON.parse(url.searchParams.get("or_filters") ?? "[]")).toEqual([
      ["allocated_to", "=", "pksp.e2e@example.com"],
    ]);
    expect(url.searchParams.get("limit_start")).toBe("40");
    expect(url.searchParams.get("limit_page_length")).toBe("20");
    expect(url.searchParams.get("order_by")).toBe("date asc");
  });

  it("falls back to the default order when sort is unsupported", async () => {
    await getTasksList({ sort: "modified desc; drop table" });

    const [path] = request.mock.calls[0] as [string];
    const url = new URL(`http://localhost${path}`);
    expect(url.searchParams.get("order_by")).toBe("modified desc");
  });
});
