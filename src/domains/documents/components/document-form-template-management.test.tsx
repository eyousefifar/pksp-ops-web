import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentFormTemplateManagement } from "@/domains/documents/components/document-form-template-management";
import type { DocumentFormTemplate } from "@/domains/documents/model";
import type { DocumentFormTemplateActionState } from "@/domains/documents/usecases/manage-document-form-template-action";

const mocks = vi.hoisted(() => ({
  createAction: vi.fn(),
  updateAction: vi.fn(),
  retireAction: vi.fn(),
  createState: {
    current: { status: "idle" } as DocumentFormTemplateActionState,
  },
  updateState: {
    current: { status: "idle" } as DocumentFormTemplateActionState,
  },
  retireState: {
    current: { status: "idle" } as DocumentFormTemplateActionState,
  },
  formStatus: {
    pending: false,
  },
  actionCallIndex: 0,
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");

  return {
    ...actual,
    useActionState: vi.fn(() => {
      const result =
        mocks.actionCallIndex === 0
          ? [mocks.createState.current, mocks.createAction]
          : mocks.actionCallIndex === 1
            ? [mocks.updateState.current, mocks.updateAction]
            : [mocks.retireState.current, mocks.retireAction];
      mocks.actionCallIndex += 1;
      return result as [DocumentFormTemplateActionState, typeof mocks.createAction | typeof mocks.updateAction | typeof mocks.retireAction];
    }),
  };
});

vi.mock("react-dom", async () => {
  const actual = await vi.importActual<typeof import("react-dom")>("react-dom");

  return {
    ...actual,
    useFormStatus: () => ({ pending: mocks.formStatus.pending }),
  };
});

describe("DocumentFormTemplateManagement", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.createAction.mockReset();
    mocks.updateAction.mockReset();
    mocks.retireAction.mockReset();
    mocks.createState.current = { status: "idle" };
    mocks.updateState.current = { status: "idle" };
    mocks.retireState.current = { status: "idle" };
    mocks.formStatus.pending = false;
    mocks.actionCallIndex = 0;
  });

  it("renders all three forms when templates exist", () => {
    render(<DocumentFormTemplateManagement templates={templates} enabled />);

    const createForm = screen.getByRole("form", { name: documentsCopy.formTemplates.createSubmit });
    const updateForm = screen.getByRole("form", { name: documentsCopy.formTemplates.updateSubmit });
    const retireForm = screen.getByRole("form", { name: documentsCopy.formTemplates.retireSubmit });

    expect(screen.getByRole("heading", { name: documentsCopy.formTemplates.manageTitle })).toBeVisible();
    expect(createForm).toBeVisible();
    expect(updateForm).toBeVisible();
    expect(retireForm).toBeVisible();
    expect(within(createForm).getByLabelText(documentsCopy.formTemplates.template)).toBeEnabled();
    expect(within(updateForm).getByRole("combobox", { name: documentsCopy.formTemplates.selected })).toBeEnabled();
    expect(screen.getByText(documentsCopy.formTemplates.manageHint)).toBeVisible();
  });

  it("disables forms and shows the disabled reason when ERPNext is not enabled", () => {
    render(
      <DocumentFormTemplateManagement
        templates={templates}
        enabled={false}
        disabledReasonFa={documentsCopy.formTemplates.disabled}
      />,
    );

    expect(within(screen.getByRole("form", { name: documentsCopy.formTemplates.createSubmit })).getByLabelText(documentsCopy.formTemplates.template)).toBeDisabled();
    expect(within(screen.getByRole("form", { name: documentsCopy.formTemplates.updateSubmit })).getByRole("combobox", { name: documentsCopy.formTemplates.selected })).toBeDisabled();
    expect(screen.getByText(documentsCopy.formTemplates.disabled)).toBeVisible();
  });

  it("shows the empty state and locks the update and retire forms", () => {
    render(<DocumentFormTemplateManagement templates={[]} enabled />);

    expect(screen.getByText(documentsCopy.formTemplates.empty)).toBeVisible();
    expect(within(screen.getByRole("form", { name: documentsCopy.formTemplates.createSubmit })).getByLabelText(documentsCopy.formTemplates.template)).toBeEnabled();
    expect(within(screen.getByRole("form", { name: documentsCopy.formTemplates.updateSubmit })).getByRole("combobox", { name: documentsCopy.formTemplates.selected })).toBeDisabled();
    expect(within(screen.getByRole("form", { name: documentsCopy.formTemplates.retireSubmit })).getByRole("combobox", { name: documentsCopy.formTemplates.selected })).toBeDisabled();
  });

  it("shows pending, success, and error states for each action", () => {
    mocks.formStatus.pending = true;
    const { rerender } = render(<DocumentFormTemplateManagement templates={templates} enabled />);
    expect(screen.getAllByRole("button")[0]).toBeDisabled();

    mocks.formStatus.pending = false;
    mocks.createState.current = { status: "success", messageFa: documentsCopy.formTemplates.createSuccess };
    mocks.actionCallIndex = 0;
    rerender(<DocumentFormTemplateManagement templates={templates} enabled />);
    expect(screen.getAllByText(documentsCopy.formTemplates.createSuccess)[0]).toHaveAttribute("aria-live", "polite");

    mocks.updateState.current = { status: "error", messageFa: "عنوان قالب فرم معتبر نیست." };
    mocks.actionCallIndex = 0;
    rerender(<DocumentFormTemplateManagement templates={templates} enabled />);
    expect(screen.getAllByText("عنوان قالب فرم معتبر نیست.")[0]).toHaveAttribute("aria-live", "polite");

    mocks.retireState.current = { status: "success", messageFa: documentsCopy.formTemplates.retireSuccess };
    mocks.actionCallIndex = 0;
    rerender(<DocumentFormTemplateManagement templates={templates} enabled />);
    expect(screen.getAllByText(documentsCopy.formTemplates.retireSuccess)[0]).toHaveAttribute("aria-live", "polite");
  });

  it("renders selected template values in the update and retire controls", () => {
    render(<DocumentFormTemplateManagement templates={templates} enabled />);

    const updateForm = screen.getByRole("form", { name: documentsCopy.formTemplates.updateSubmit });
    expect(within(updateForm).getByRole("combobox", { name: documentsCopy.formTemplates.selected })).toHaveValue(templates[0].id);
    expect(within(updateForm).getByLabelText(documentsCopy.formTemplates.updateTemplate)).toHaveValue(templates[0].label);

    const retireForm = screen.getByRole("form", { name: documentsCopy.formTemplates.retireSubmit });
    expect(within(retireForm).getByRole("combobox", { name: documentsCopy.formTemplates.selected })).toHaveValue(templates[0].id);
  });
});

const templates: DocumentFormTemplate[] = [
  {
    id: "tpl-contract",
    label: "قالب قرارداد",
    description: "قالب استاندارد قراردادها",
    category: "contract" as const,
    version: "v1.0",
    status: "active" as const,
    sections: [
      {
        id: "sec-parties",
        label: "اطلاعات طرفین",
        fields: [
          {
            id: "fld-contractor",
            label: "پیمانکار",
            type: "text" as const,
            required: true,
            validation: null,
            options: [],
            visibilityRule: null,
          },
          {
            id: "fld-amount",
            label: "مبلغ",
            type: "number" as const,
            required: true,
            validation: "^\\d+$",
            options: [],
            visibilityRule: null,
          },
        ],
      },
    ],
    updatedAt: "2025-03-15T10:30:00Z",
    documentCount: 12,
  },
  {
    id: "tpl-meeting",
    label: "قالب صورت‌جلسه",
    description: null,
    category: "meeting" as const,
    version: "v2.1",
    status: "draft" as const,
    sections: [
      {
        id: "sec-attendees",
        label: "شرکت‌کنندگان",
        fields: [
          {
            id: "fld-chair",
            label: "رئیس جلسه",
            type: "user" as const,
            required: true,
            validation: null,
            options: [],
            visibilityRule: null,
          },
        ],
      },
    ],
    updatedAt: null,
    documentCount: 3,
  },
];
