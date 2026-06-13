import { describe, expect, it } from "vitest";
import { fetchWorkDeskOverview } from "@/domains/platform/adapters/frappe/fetch-work-desk";
import type { EnabledFrappeRuntimeConfig } from "@/lib/frappe/types";

const config: EnabledFrappeRuntimeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: {
    type: "token",
    apiKey: "api-key",
    apiSecret: "api-secret",
  },
};

describe("fetchWorkDeskOverview", () => {
  it("uses standard ERPNext resources when the custom work-desk method is not installed", async () => {
    const fetcher = async (input: string | URL | Request) => {
      const url = new URL(String(input));

      if (url.pathname === "/api/method/pksp_erp.api.reports.work_desk") {
        return json({ exception: "No module named 'pksp_erp.api.reports'" }, 417);
      }

      if (url.pathname === "/api/method/frappe.auth.get_logged_user") {
        return json({ message: "pksp.e2e@example.com" });
      }

      if (url.pathname === "/api/resource/PKSP%20Correspondence%20Letter") {
        return json({
          data: [
            {
              name: "LETTER-26-00005",
              title: "Live letter",
              status: "Registered",
              priority: "High",
              owner: "secretariat@example.com",
              modified: "2026-06-11 09:00:00",
            },
          ],
        });
      }

      if (url.pathname === "/api/resource/PKSP%20Document") {
        return json({
          data: [
            {
              name: "DOC-0199",
              title: "Live document",
              final_status: "draft",
              archive_state: "active",
              owner: "pksp.e2e@example.com",
              modified: "2026-06-11 08:00:00",
            },
          ],
        });
      }

      if (url.pathname === "/api/resource/ToDo") {
        return json({
          data: [
            {
              name: "rkujdp4qmt",
              description: "Live task",
              status: "Open",
              priority: "High",
              date: "2026-06-12",
              allocated_to: "pksp.e2e@example.com",
              modified: "2026-06-11 10:00:00",
            },
          ],
        });
      }

      if (url.pathname === "/api/resource/Event") {
        return json({
          data: [
            {
              name: "EV00002",
              subject: "Live meeting",
              status: "Open",
              event_category: "Meeting",
              starts_on: "2026-06-12 10:00:00",
              owner: "pksp.e2e@example.com",
              modified: "2026-06-11 07:00:00",
            },
          ],
        });
      }

      return json({ exception: `Unexpected URL ${url.pathname}` }, 404);
    };

    const overview = await fetchWorkDeskOverview({
      config,
      fetcher,
      now: new Date("2026-06-11T12:00:00.000Z"),
      sessionId: "session-123",
    });

    expect(overview.source).toBe("erpnext");
    expect(overview.connection.status).toBe("ok");
    expect(overview.currentUser.email).toBe("pksp.e2e@example.com");
    expect(overview.queueItems.map((item) => item.id)).toEqual([
      "rkujdp4qmt",
      "LETTER-26-00005",
      "DOC-0199",
      "EV00002",
    ]);
    expect(overview.queueItems.map((item) => item.id)).not.toContain("CORR-0001");
    expect(overview.queueItems.find((item) => item.id === "rkujdp4qmt")?.href).toBe("/tasks/rkujdp4qmt");
  });
});

function json(body: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}
