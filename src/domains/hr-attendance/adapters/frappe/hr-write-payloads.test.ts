import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAttendance } from "@/domains/hr-attendance/adapters/frappe/create-attendance";
import { updateAttendance } from "@/domains/hr-attendance/adapters/frappe/update-attendance";
import { createExpense } from "@/domains/hr-expense/adapters/frappe/create-expense";
import { updateExpense } from "@/domains/hr-expense/adapters/frappe/update-expense";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("HR write adapters", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "OK" } });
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

  it("passes plain object bodies to the shared Frappe client", async () => {
    await createAttendance({
      employee: "HR-EMP-00001",
      attendance_date: "2026-06-11",
      status: "Present",
      working_hours: 8,
    });
    await updateAttendance("PKSP-ATT-26-0007", { remarks: "Updated" });
    await createExpense({
      employee: "HR-EMP-00001",
      expense_type: "Travel",
      amount: 125,
      expense_date: "2026-06-11",
      currency: "IRR",
    });
    await updateExpense("PKSP-EXP-26-0008", { description: "Updated" });

    const bodies = request.mock.calls.map(([, options]) => options.body);

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456", requireSession: true });
    expect(bodies).toEqual([
      {
        employee: "HR-EMP-00001",
        attendance_date: "2026-06-11",
        status: "Present",
        working_hours: 8,
      },
      { remarks: "Updated" },
      {
        employee: "HR-EMP-00001",
        expense_type: "Travel",
        amount: 125,
        expense_date: "2026-06-11",
        status: "Draft",
        currency: "IRR",
      },
      { description: "Updated" },
    ]);
    expect(bodies.every((body) => typeof body === "object" && typeof body !== "string")).toBe(true);
  });
});
