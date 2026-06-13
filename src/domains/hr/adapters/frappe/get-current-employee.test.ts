import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentEmployee } from "./get-current-employee";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getCurrentEmployee", () => {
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
  });

  it("resolves the ERPNext Employee linked to the current user", async () => {
    request.mockResolvedValue({
      message: {
        name: "HR-EMP-00001",
        employee_name: "QA Audit Employee",
      },
    });

    await expect(getCurrentEmployee()).resolves.toEqual({
      name: "HR-EMP-00001",
      employeeName: "QA Audit Employee",
    });
    expect(createFrappeClient).toHaveBeenCalledWith({
      sessionId: "session-123456",
      requireSession: true,
    });
    expect(request).toHaveBeenCalledWith("/api/method/frappe.client.get_value", {
      query: {
        doctype: "Employee",
        fieldname: ["name", "employee_name"],
        filters: { user_id: "pksp.e2e@example.com" },
      },
    });
  });

  it("returns null when there is no authenticated app session", async () => {
    vi.mocked(readAuthSession).mockResolvedValue(null);

    await expect(getCurrentEmployee()).resolves.toBeNull();
    expect(createFrappeClient).not.toHaveBeenCalled();
  });

  it("returns null when ERPNext has no Employee for the user", async () => {
    request.mockResolvedValue({ message: null });

    await expect(getCurrentEmployee()).resolves.toBeNull();
  });
});

