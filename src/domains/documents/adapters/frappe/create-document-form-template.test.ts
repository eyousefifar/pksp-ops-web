import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDocumentFormTemplate } from "@/domains/documents/adapters/frappe/create-document-form-template";
import { documentsFrappeMethods } from "@/domains/documents/adapters/frappe/contracts";
import { createFrappeClient } from "@/lib/frappe/client";

vi.mock("@/lib/frappe/client", () => ({
  createFrappeClient: vi.fn(),
}));

describe("createDocumentFormTemplate", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const validTemplate = {
    status: "ok" as const,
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
          {
            id: "fld-002",
            label: "تاریخ تولد",
            type: "date" as const,
            required: false,
            validation: null,
            options: [],
            visibilityRule: null,
          },
        ],
      },
      {
        id: "sec-002",
        label: "اطلاعات مالی",
        fields: [
          {
            id: "fld-003",
            label: "مبلغ",
            type: "number" as const,
            required: true,
            validation: null,
            options: [],
            visibilityRule: "fld-001 != ''",
          },
        ],
      },
    ],
  };

  it("creates a client with the provided session id and calls the create form template method with nested payload", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocumentFormTemplate({ template: validTemplate, sessionId: "session-123456" });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: "session-123456" });
    expect(callMethod).toHaveBeenCalledWith(documentsFrappeMethods.createFormTemplate, {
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
              {
                field_id: "fld-002",
                label: "تاریخ تولد",
                field_type: "date",
                required: false,
                validation: null,
                options: [],
                visibility_rule: null,
              },
            ],
          },
          {
            section_id: "sec-002",
            label: "اطلاعات مالی",
            fields: [
              {
                field_id: "fld-003",
                label: "مبلغ",
                field_type: "number",
                required: true,
                validation: null,
                options: [],
                visibility_rule: "fld-001 != ''",
              },
            ],
          },
        ],
      },
    });
  });

  it("creates a client without a session id when omitted", async () => {
    const callMethod = vi.fn().mockResolvedValue(undefined);
    vi.mocked(createFrappeClient).mockReturnValue({
      callMethod,
    } as unknown as ReturnType<typeof createFrappeClient>);

    await createDocumentFormTemplate({ template: validTemplate });

    expect(createFrappeClient).toHaveBeenCalledWith({ sessionId: undefined });
  });
});
