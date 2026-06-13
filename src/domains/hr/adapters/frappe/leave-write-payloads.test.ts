import { beforeEach, describe, expect, it, vi } from "vitest";
import { createLeave } from "./create-leave";
import { updateLeave } from "./update-leave";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Leave write adapters", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "LEAVE-26-00013" } });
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

  it("passes plain leave payloads and encodes update names", async () => {
    await createLeave({
      employee: "HR-EMP-00001",
      leave_type: "Casual Leave",
      from_date: "2026-06-14",
      to_date: "2026-06-15",
      total_leave_days: 2,
      status: "Draft",
    });
    await updateLeave("LEAVE/26 00013", { status: "Open", reason: "Updated" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456", requireSession: true });
    expect(request).toHaveBeenNthCalledWith(1, "/api/resource/PKSP%20Leave%20Application", {
      method: "POST",
      body: {
        employee: "HR-EMP-00001",
        leave_type: "Casual Leave",
        from_date: "2026-06-14",
        to_date: "2026-06-15",
        total_leave_days: 2,
        status: "Draft",
      },
    });
    expect(request).toHaveBeenNthCalledWith(2, "/api/resource/PKSP%20Leave%20Application/LEAVE%2F26%2000013", {
      method: "PUT",
      body: { status: "Open", reason: "Updated" },
    });
    expect(request.mock.calls.map(([, options]) => options.body).every((body) => typeof body !== "string")).toBe(
      true,
    );
  });
});
