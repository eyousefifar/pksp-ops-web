import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTask } from "./create-task";
import { updateTask } from "./update-task";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Task write adapters", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "TODO-0001" } });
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

  it("passes plain ToDo payloads and encodes update names", async () => {
    await createTask({
      description: "Follow up with customer",
      status: "Open",
      priority: "High",
      date: "2026-06-14",
      allocated_to: "pksp.e2e@example.com",
      reference_type: "Lead",
      reference_name: "CRM-LEAD-0001",
    });
    await updateTask("TODO/0001 with space", {
      status: "Closed",
      priority: "Medium",
      reference_type: "Customer",
      reference_name: "QA Customer",
    });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456", requireSession: true });
    expect(request).toHaveBeenNthCalledWith(1, "/api/resource/ToDo", {
      method: "POST",
      body: {
        description: "Follow up with customer",
        status: "Open",
        priority: "High",
        date: "2026-06-14",
        allocated_to: "pksp.e2e@example.com",
        reference_type: "Lead",
        reference_name: "CRM-LEAD-0001",
      },
    });
    expect(request).toHaveBeenNthCalledWith(2, "/api/resource/ToDo/TODO%2F0001%20with%20space", {
      method: "PUT",
      body: {
        status: "Closed",
        priority: "Medium",
        reference_type: "Customer",
        reference_name: "QA Customer",
      },
    });
    expect(request.mock.calls.map(([, options]) => options.body).every((body) => typeof body !== "string")).toBe(
      true,
    );
  });
});
