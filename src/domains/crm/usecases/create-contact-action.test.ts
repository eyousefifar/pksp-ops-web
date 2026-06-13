import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { createContactAction } from "./create-contact-action";
import { createContact } from "../adapters/frappe/create-contact";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("../adapters/frappe/create-contact", () => ({
  createContact: vi.fn(),
}));

describe("createContactAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(createContact).mockResolvedValue({
      data: {
        name: "CONTACT-1",
        first_name: "Linked",
      },
    });
  });

  it("revalidates the linked Customer detail page after contact creation", async () => {
    const result = await createContactAction({
      first_name: "Linked",
      company_name: "E2E Customer",
      links: [{ link_doctype: "Customer", link_name: "E2E Customer" }],
    });

    expect(result.success).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith("/crm/contacts");
    expect(revalidatePath).toHaveBeenCalledWith("/crm/customers/E2E%20Customer");
  });
});
