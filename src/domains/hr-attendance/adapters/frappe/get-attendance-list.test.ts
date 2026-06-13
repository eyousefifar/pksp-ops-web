import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAttendanceList } from "./get-attendance-list";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getAttendanceList", () => {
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

  it("serializes attendance filters, pagination, and safe sort as one filters array", async () => {
    await getAttendanceList({
      status: "Present",
      employee: "HR-EMP-00001",
      date_from: "2026-06-01",
      date_to: "2026-06-30",
      limit: 20,
      offset: 40,
      sort: "employee_asc",
    });

    const [path, options] = request.mock.calls[0] as [string, { method: string }];
    const url = new URL(`http://localhost${path}`);

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456", requireSession: true });
    expect(options).toEqual({ method: "GET" });
    expect(url.pathname).toBe("/api/resource/PKSP%20Attendance");
    expect(url.searchParams.getAll("filters")).toHaveLength(1);
    expect(JSON.parse(url.searchParams.get("filters") ?? "[]")).toEqual([
      ["status", "=", "Present"],
      ["employee", "=", "HR-EMP-00001"],
      ["attendance_date", ">=", "2026-06-01"],
      ["attendance_date", "<=", "2026-06-30"],
    ]);
    expect(url.searchParams.get("limit_start")).toBe("40");
    expect(url.searchParams.get("limit_page_length")).toBe("20");
    expect(url.searchParams.get("order_by")).toBe("employee asc");
  });
});
