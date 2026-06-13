import { beforeEach, describe, expect, it, vi } from "vitest";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";
import { getLinkFieldOptionsMap } from "./link-options";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getLinkFieldOptionsMap", () => {
  const listDocuments = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "pksp.e2e@example.com",
      fullName: "PKSP E2E",
      issuedAt: "2026-06-11T00:00:00.000Z",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      listDocuments,
    } as unknown as ReturnType<typeof createFrappeClient>);
  });

  it("loads ERPNext link options with readable labels", async () => {
    listDocuments.mockResolvedValue([{ name: "Iran", territory_name: "Iran" }]);

    const options = await getLinkFieldOptionsMap({
      territories: { doctype: "Territory", labelField: "territory_name" },
    });

    expect(options.territories).toEqual([{ value: "Iran", label: "Iran" }]);
    expect(listDocuments).toHaveBeenCalledWith("Territory", {
      fields: ["name", "territory_name"],
      filters: undefined,
      orderBy: "name asc",
      limitPageLength: 25,
    });
  });

  it("fails open when a lookup doctype is not readable", async () => {
    listDocuments.mockRejectedValue(new Error("Forbidden"));

    await expect(
      getLinkFieldOptionsMap({
        projects: { doctype: "Project" },
      }),
    ).resolves.toEqual({ projects: [] });
  });
});
