import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateDocumentFormTemplate } from "@/domains/documents/adapters/frappe/update-document-form-template";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("updateDocumentFormTemplate", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validTemplate = {
    status: "ok" as const,
    templateId: "TPL-001",
    label: "قرارداد کاری",
    description: "فرم استاندارد قرارداد",
    category: "contract" as const,
    version: "1.0.0",
    templateStatus: "draft" as const,
    sections: [
      {
        id: "sec-001",
        label: "اطلاعات طرف اول",
        fields: [
          {
            id: "fld-001",
            label: "نام",
            type: "text" as const,
            required: true,
            validation: "^[\u0600-\u06FF]+$",
            options: [],
            visibilityRule: null,
          },
        ],
      },
    ],
    reason: "به‌روزرسانی فرم",
  };

  it("creates a client with the provided session id and calls the update form template method with nested payload", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentFormTemplate({ template: validTemplate, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.updateFormTemplate, {
      template_id: "TPL-001",
      template: {
        label: "قرارداد کاری",
        description: "فرم استاندارد قرارداد",
        category: "contract",
        version: "1.0.0",
        status: "draft",
        sections: [
          {
            section_id: "sec-001",
            label: "اطلاعات طرف اول",
            fields: [
              {
                field_id: "fld-001",
                label: "نام",
                field_type: "text",
                required: true,
                validation: "^[\u0600-\u06FF]+$",
                options: [],
                visibility_rule: null,
              },
            ],
          },
        ],
      },
      reason: "به‌روزرسانی فرم",
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await updateDocumentFormTemplate({ template: validTemplate });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
