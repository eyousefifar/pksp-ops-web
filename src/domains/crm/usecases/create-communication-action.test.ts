import { beforeEach, describe, expect, it, vi } from "vitest";
import { createCommunicationAction } from "./create-communication-action";
import { createCommunication } from "../adapters/frappe/create-communication";
import { revalidatePath } from "next/cache";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("../adapters/frappe/create-communication", () => ({
  createCommunication: vi.fn(),
}));

describe("createCommunicationAction", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(createCommunication).mockResolvedValue({
      data: {
        name: "8afhbh72i0",
        subject: "Follow-up",
      },
    });
  });

  it("revalidates all CRM detail surfaces that share the activity form", async () => {
    await expect(
      createCommunicationAction({
        subject: "Follow-up",
        communication_medium: "Phone",
        communication_type: "Communication",
        content: "Called customer.",
        reference_doctype: "Contact",
        reference_name: "CONTACT-0001",
      }),
    ).resolves.toEqual({
      success: true,
      data: {
        name: "8afhbh72i0",
        subject: "Follow-up",
      },
    });

    expect(revalidatePath).toHaveBeenCalledWith("/crm/leads/CONTACT-0001");
    expect(revalidatePath).toHaveBeenCalledWith("/crm/opportunities/CONTACT-0001");
    expect(revalidatePath).toHaveBeenCalledWith("/crm/customers/CONTACT-0001");
    expect(revalidatePath).toHaveBeenCalledWith("/crm/contacts/CONTACT-0001");
  });

  it("rejects unsupported Communication types before calling ERPNext", async () => {
    const result = await createCommunicationAction({
      subject: "Unsupported type",
      communication_medium: "Phone",
      communication_type: "Feedback",
      reference_doctype: "Lead",
      reference_name: "CRM-LEAD-0001",
    } as unknown as Parameters<typeof createCommunicationAction>[0]);

    expect(result.success).toBe(false);
    expect(createCommunication).not.toHaveBeenCalled();
  });
});
