import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentClassificationManagement } from "@/domains/documents/components/document-classification-management";
import type { DocumentClassificationActionState } from "@/domains/documents/usecases/manage-document-classification-action";

const mocks = vi.hoisted(() => ({
  createAction: vi.fn(),
  updateAction: vi.fn(),
  deleteAction: vi.fn(),
  createState: {
    current: { status: "idle" } as DocumentClassificationActionState,
  },
  updateState: {
    current: { status: "idle" } as DocumentClassificationActionState,
  },
  deleteState: {
    current: { status: "idle" } as DocumentClassificationActionState,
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
            : [mocks.deleteState.current, mocks.deleteAction];
      mocks.actionCallIndex += 1;
      return result as [DocumentClassificationActionState, typeof mocks.createAction | typeof mocks.updateAction | typeof mocks.deleteAction];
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

describe("DocumentClassificationManagement", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.createAction.mockReset();
    mocks.updateAction.mockReset();
    mocks.deleteAction.mockReset();
    mocks.createState.current = { status: "idle" };
    mocks.updateState.current = { status: "idle" };
    mocks.deleteState.current = { status: "idle" };
    mocks.formStatus.pending = false;
    mocks.actionCallIndex = 0;
  });

  it("renders all three forms when classifications exist", () => {
    render(<DocumentClassificationManagement classifications={classifications} enabled />);

    const createForm = screen.getByRole("form", { name: documentsCopy.classifications.createSubmit });
    const updateForm = screen.getByRole("form", { name: documentsCopy.classifications.updateSubmit });
    const deleteForm = screen.getByRole("form", { name: documentsCopy.classifications.deleteSubmit });

    expect(screen.getByRole("heading", { name: documentsCopy.classifications.manageTitle })).toBeVisible();
    expect(createForm).toBeVisible();
    expect(updateForm).toBeVisible();
    expect(deleteForm).toBeVisible();
    expect(within(createForm).getByLabelText(documentsCopy.classifications.label)).toBeEnabled();
    expect(within(updateForm).getByLabelText(documentsCopy.classifications.selected)).toBeEnabled();
    expect(screen.getByText(documentsCopy.classifications.manageHint)).toBeVisible();
  });

  it("disables forms and shows the disabled reason when ERPNext is not enabled", () => {
    render(
      <DocumentClassificationManagement
        classifications={classifications}
        enabled={false}
        disabledReasonFa={documentsCopy.classifications.disabled}
      />,
    );

    expect(within(screen.getByRole("form", { name: documentsCopy.classifications.createSubmit })).getByLabelText(documentsCopy.classifications.label)).toBeDisabled();
    expect(within(screen.getByRole("form", { name: documentsCopy.classifications.updateSubmit })).getByLabelText(documentsCopy.classifications.selected)).toBeDisabled();
    expect(screen.getByText(documentsCopy.classifications.disabled)).toBeVisible();
  });

  it("shows the no-classifications state and locks the selection forms", () => {
    render(<DocumentClassificationManagement classifications={[]} enabled />);

    expect(screen.getByText(documentsCopy.classifications.noClassifications)).toBeVisible();
    expect(within(screen.getByRole("form", { name: documentsCopy.classifications.createSubmit })).getByLabelText(documentsCopy.classifications.label)).toBeEnabled();
    expect(within(screen.getByRole("form", { name: documentsCopy.classifications.updateSubmit })).getByLabelText(documentsCopy.classifications.selected)).toBeDisabled();
  });

  it("shows pending, success, and error states", () => {
    mocks.formStatus.pending = true;
    const { rerender } = render(<DocumentClassificationManagement classifications={classifications} enabled />);
    expect(screen.getAllByRole("button")[0]).toBeDisabled();

    mocks.formStatus.pending = false;
    mocks.createState.current = { status: "success", messageFa: documentsCopy.classifications.createSuccess };
    mocks.actionCallIndex = 0;
    rerender(<DocumentClassificationManagement classifications={classifications} enabled />);
    expect(screen.getAllByText(documentsCopy.classifications.createSuccess)[0]).toHaveAttribute("aria-live", "polite");

    mocks.updateState.current = { status: "error", messageFa: "عنوان طبقه‌بندی معتبر نیست." };
    mocks.actionCallIndex = 0;
    rerender(<DocumentClassificationManagement classifications={classifications} enabled />);
    expect(screen.getAllByText("عنوان طبقه‌بندی معتبر نیست.")[0]).toHaveAttribute("aria-live", "polite");

    mocks.deleteState.current = { status: "success", messageFa: documentsCopy.classifications.deleteSuccess };
    mocks.actionCallIndex = 0;
    rerender(<DocumentClassificationManagement classifications={classifications} enabled />);
    expect(screen.getAllByText(documentsCopy.classifications.deleteSuccess)[0]).toHaveAttribute("aria-live", "polite");
  });

  it("renders selected classification values in the update and delete controls", () => {
    render(<DocumentClassificationManagement classifications={classifications} enabled />);

    const updateForm = screen.getByRole("form", { name: documentsCopy.classifications.updateSubmit });
    expect(within(updateForm).getByRole("combobox", { name: documentsCopy.classifications.selected })).toHaveValue(classifications[0].id);
    expect(within(updateForm).getByLabelText(documentsCopy.classifications.label)).toHaveValue(classifications[0].label);

    const deleteForm = screen.getByRole("form", { name: documentsCopy.classifications.deleteSubmit });
    expect(within(deleteForm).getByRole("combobox", { name: documentsCopy.classifications.selected })).toHaveValue(classifications[0].id);
  });
});

const classifications = [
  {
    id: "class-contracts",
    label: "قراردادها",
    scheme: "subject" as const,
    documentCount: 12,
  },
  {
    id: "class-operations",
    label: "عملیات",
    scheme: "composite" as const,
    documentCount: 3,
  },
];
