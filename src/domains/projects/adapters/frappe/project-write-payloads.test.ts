import { beforeEach, describe, expect, it, vi } from "vitest";
import { createProject } from "@/domains/projects/adapters/frappe/create-project";
import { updateProject } from "@/domains/projects/adapters/frappe/update-project";
import { createProjectTask } from "@/domains/projects/adapters/frappe/create-project-task";
import { updateProjectTask } from "@/domains/projects/adapters/frappe/update-project-task";
import { createTimesheet } from "@/domains/projects/adapters/frappe/create-timesheet";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("project write adapters", () => {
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
    await createProject({
      project_name: "Project",
      status: "Open",
      company: "PKSP",
      priority: "High",
      estimated_costing: 0,
    });
    await updateProject("PROJ-0001", { notes: "Updated" });
    await createProjectTask({ subject: "Task", project: "PROJ-0001", status: "Open", priority: "Medium" });
    await updateProjectTask("TASK-2026-00001", { description: "Updated" });
    await createTimesheet({
      employee: "HR-EMP-00001",
      status: "Draft",
      parent_project: "PROJ-0001",
      company: "PKSP",
      time_logs: [
        {
          activity_type: "QA Audit Activity",
          from_time: "2026-06-13T09:00",
          to_time: "2026-06-13T10:00",
          hours: 1,
          is_billable: false,
        },
      ],
    });

    const bodies = request.mock.calls.map(([, options]) => options.body);

    expect(bodies).toEqual([
      { project_name: "Project", status: "Open", company: "PKSP", estimated_costing: 0, priority: "High" },
      { notes: "Updated" },
      { subject: "Task", project: "PROJ-0001", status: "Open", priority: "Medium" },
      { description: "Updated" },
      {
        employee: "HR-EMP-00001",
        status: "Draft",
        start_date: "2026-06-13",
        parent_project: "PROJ-0001",
        company: "PKSP",
        time_logs: [
          {
            activity_type: "QA Audit Activity",
            from_time: "2026-06-13 09:00:00",
            to_time: "2026-06-13 10:00:00",
            hours: 1,
            project: "PROJ-0001",
            is_billable: 0,
          },
        ],
      },
    ]);
    expect(bodies.every((body) => typeof body === "object" && typeof body !== "string")).toBe(true);
  });
});
