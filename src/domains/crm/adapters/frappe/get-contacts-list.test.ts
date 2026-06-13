import { beforeEach, describe, expect, it, vi } from "vitest";
import { getContactsList } from "./get-contacts-list";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("getContactsList", () => {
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

  it("combines Dynamic Link rows with Customer company_name fallback", async () => {
    listDocuments.mockImplementation((doctype: string, params: { filters?: unknown[] }) => {
      if (doctype === "Dynamic Link") {
        return Promise.resolve([
          { parent: "CONTACT-1" },
          { parent: "CONTACT-2" },
          { parent: "CONTACT-1" },
        ]);
      }

      if (doctype === "Contact" && params.filters?.some((filter) => Array.isArray(filter) && filter[0] === "name")) {
        return Promise.resolve([
          {
            name: "CONTACT-1",
            first_name: "Linked",
            company_name: "",
            modified: "2026-06-11 08:00:00.000000",
          },
          {
            name: "CONTACT-2",
            first_name: "Also Linked",
            company_name: "",
            modified: "2026-06-11 07:00:00.000000",
          },
        ]);
      }

      return Promise.resolve([
        {
          name: "CONTACT-3",
          first_name: "Company Fallback",
          company_name: "E2E Customer",
          modified: "2026-06-11 09:00:00.000000",
        },
        {
          name: "CONTACT-1",
          first_name: "Linked",
          company_name: "E2E Customer",
          modified: "2026-06-11 08:00:00.000000",
        },
      ]);
    });

    const contacts = await getContactsList({
      linkDoctype: "Customer",
      linkName: "E2E Customer",
      companyName: "E2E Customer",
      limit: 20,
    });

    expect(createFrappeClient).toHaveBeenCalledWith({
      sessionId: "session-123456",
      requireSession: true,
    });
    expect(listDocuments).toHaveBeenCalledWith(
      "Dynamic Link",
      expect.objectContaining({
        fields: ["parent"],
        filters: [
          ["parenttype", "=", "Contact"],
          ["link_doctype", "=", "Customer"],
          ["link_name", "=", "E2E Customer"],
        ],
      }),
    );
    expect(contacts.map((contact) => contact.name)).toEqual(["CONTACT-3", "CONTACT-1", "CONTACT-2"]);
  });

  it("falls back to company_name when Dynamic Link cannot be listed", async () => {
    listDocuments.mockImplementation((doctype: string) => {
      if (doctype === "Dynamic Link") {
        return Promise.reject(new Error("No permission for Dynamic Link"));
      }

      return Promise.resolve([
        {
          name: "CONTACT-4",
          first_name: "Company Only",
          company_name: "E2E Customer",
          modified: "2026-06-11 10:00:00.000000",
        },
      ]);
    });

    const contacts = await getContactsList({
      linkDoctype: "Customer",
      linkName: "E2E Customer",
      companyName: "E2E Customer",
    });

    expect(contacts.map((contact) => contact.name)).toEqual(["CONTACT-4"]);
    expect(listDocuments).toHaveBeenCalledWith(
      "Contact",
      expect.objectContaining({
        filters: [["company_name", "in", ["E2E Customer"]]],
      }),
    );
  });
});
