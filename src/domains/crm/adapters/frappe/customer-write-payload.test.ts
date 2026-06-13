import { beforeEach, describe, expect, it, vi } from "vitest";
import { createCustomer } from "./create-customer";
import type { CustomerCreateInput } from "../../model";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/auth/session-cookie", () => ({
  readAuthSession: vi.fn(),
}));

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("Customer write adapter", () => {
  const request = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    request.mockResolvedValue({ data: { name: "CRM-CUST-2026-00001" } });
    vi.mocked(readAuthSession).mockResolvedValue({
      sid: "session-123456",
      user: "pksp.e2e@example.com",
      fullName: "PKSP E2E",
      issuedAt: "2026-06-13T00:00:00.000Z",
    });
    vi.mocked(createFrappeClient).mockReturnValue({
      request,
    } as unknown as ReturnType<typeof createFrappeClient>);
  });

  it("sends only live ERPNext Customer fields", async () => {
    await createCustomer({
      customer_name: "QA Customer",
      customer_type: "Company",
      customer_group: "Commercial",
      territory: "Iran",
      default_currency: "IRR",
      marketing: true,
    } as CustomerCreateInput & { marketing: boolean });

    expect(request).toHaveBeenCalledWith("/api/resource/Customer", {
      method: "POST",
      body: {
        customer_name: "QA Customer",
        customer_type: "Company",
        customer_group: "Commercial",
        territory: "Iran",
        default_currency: "IRR",
      },
    });
    expect(request.mock.calls[0]?.[1]?.body).not.toHaveProperty("marketing");
  });
});
