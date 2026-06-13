import { beforeEach, describe, expect, it, vi } from "vitest";
import { getProjectsList } from "./get-projects-list";
import { getProjectTasksList } from "./get-project-tasks-list";
import { getTimesheetsList } from "./get-timesheets-list";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Project list adapters", () => {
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

  it("serializes Project filters and sort as one filters array", async () => {
    await getProjectsList({
      status: "Open",
      customer: "QA Customer",
      limit: 20,
      offset: 20,
      sort: "customer_asc",
    });

    const [path, options] = request.mock.calls[0] as [string, { method: string }];
    const url = new URL(`http://localhost${path}`);

    expect(options).toEqual({ method: "GET" });
    expect(url.pathname).toBe("/api/resource/Project");
    expect(url.searchParams.getAll("filters")).toHaveLength(1);
    expect(JSON.parse(url.searchParams.get("filters") ?? "[]")).toEqual([
      ["status", "=", "Open"],
      ["customer", "=", "QA Customer"],
    ]);
    expect(url.searchParams.get("limit_start")).toBe("20");
    expect(url.searchParams.get("limit_page_length")).toBe("20");
    expect(url.searchParams.get("order_by")).toBe("customer asc");
  });

  it("serializes Task filters and falls back to safe sort when unsupported", async () => {
    await getProjectTasksList({
      project: "PROJ-0001",
      status: "Open",
      limit: 10,
      offset: 30,
      sort: "subject asc; drop table",
    });

    const [path] = request.mock.calls[0] as [string];
    const url = new URL(`http://localhost${path}`);

    expect(url.pathname).toBe("/api/resource/Task");
    expect(JSON.parse(url.searchParams.get("filters") ?? "[]")).toEqual([
      ["project", "=", "PROJ-0001"],
      ["status", "=", "Open"],
    ]);
    expect(url.searchParams.get("limit_start")).toBe("30");
    expect(url.searchParams.get("limit_page_length")).toBe("10");
    expect(url.searchParams.get("order_by")).toBe("modified desc");
  });

  it("serializes Timesheet filters and sort as one filters array", async () => {
    await getTimesheetsList({
      employee: "HR-EMP-00001",
      status: "Draft",
      parent_project: "PROJ-0001",
      limit: 50,
      offset: 0,
      sort: "total_hours_desc",
    });

    const [path] = request.mock.calls[0] as [string];
    const url = new URL(`http://localhost${path}`);

    expect(url.pathname).toBe("/api/resource/Timesheet");
    expect(url.searchParams.getAll("filters")).toHaveLength(1);
    expect(JSON.parse(url.searchParams.get("filters") ?? "[]")).toEqual([
      ["employee", "=", "HR-EMP-00001"],
      ["status", "=", "Draft"],
      ["parent_project", "=", "PROJ-0001"],
    ]);
    expect(url.searchParams.get("limit_start")).toBe("0");
    expect(url.searchParams.get("limit_page_length")).toBe("50");
    expect(url.searchParams.get("order_by")).toBe("total_hours desc");
  });
});
