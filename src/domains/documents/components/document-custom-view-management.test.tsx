import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentCustomViewManagement } from "@/domains/documents/components/document-custom-view-management";
import type { DocumentCustomViewActionState } from "@/domains/documents/usecases/manage-document-custom-view-action";
import type { DocumentCustomView, DocumentsList } from "@/domains/documents/model";

const mocks = vi.hoisted(() => ({
  createAction: vi.fn(),
  updateAction: vi.fn(),
  deleteAction: vi.fn(),
  createState: {
    current: { status: "idle" } as DocumentCustomViewActionState,
  },
  updateState: {
    current: { status: "idle" } as DocumentCustomViewActionState,
  },
  deleteState: {
    current: { status: "idle" } as DocumentCustomViewActionState,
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
      return result as [DocumentCustomViewActionState, typeof mocks.createAction | typeof mocks.updateAction | typeof mocks.deleteAction];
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

describe("DocumentCustomViewManagement", () => {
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

  it("renders all three forms when custom views exist", () => {
    render(<DocumentCustomViewManagement customViews={customViews} filters={filters} enabled />);

    const createForm = screen.getByRole("form", { name: documentsCopy.views.createSubmit });
    const updateForm = screen.getByRole("form", { name: documentsCopy.views.updateSubmit });
    const deleteForm = screen.getByRole("form", { name: documentsCopy.views.deleteSubmit });

    expect(screen.getByRole("heading", { name: documentsCopy.views.manageTitle })).toBeVisible();
    expect(createForm).toBeVisible();
    expect(updateForm).toBeVisible();
    expect(deleteForm).toBeVisible();
    expect(within(createForm).getByLabelText(documentsCopy.views.label)).toBeEnabled();
    expect(within(updateForm).getByRole("combobox", { name: documentsCopy.views.selected })).toBeEnabled();
    expect(screen.getByText(documentsCopy.views.manageHint)).toBeVisible();
  });

  it("disables forms and shows disabled copy when ERPNext is not enabled", () => {
    render(
      <DocumentCustomViewManagement
        customViews={customViews}
        filters={filters}
        enabled={false}
        disabledReasonFa={documentsCopy.views.disabled}
      />,
    );

    expect(within(screen.getByRole("form", { name: documentsCopy.views.createSubmit })).getByLabelText(documentsCopy.views.label)).toBeDisabled();
    expect(within(screen.getByRole("form", { name: documentsCopy.views.updateSubmit })).getByRole("combobox", { name: documentsCopy.views.selected })).toBeDisabled();
    expect(screen.getByText(documentsCopy.views.disabled)).toBeVisible();
  });

  it("shows the no-views and no-saved-state copy when nothing is selected", () => {
    render(<DocumentCustomViewManagement customViews={[]} filters={{}} enabled />);

    expect(screen.getByText(documentsCopy.views.noViews)).toBeVisible();
    expect(screen.getByText(documentsCopy.views.noSavedState)).toBeVisible();
    expect(within(screen.getByRole("form", { name: documentsCopy.views.createSubmit })).getByLabelText(documentsCopy.views.label)).toBeDisabled();
    expect(within(screen.getByRole("form", { name: documentsCopy.views.updateSubmit })).getByRole("combobox", { name: documentsCopy.views.selected })).toBeDisabled();
  });

  it("shows pending, success, and error states", () => {
    mocks.formStatus.pending = true;
    const { rerender } = render(<DocumentCustomViewManagement customViews={customViews} filters={filters} enabled />);
    expect(screen.getAllByRole("button")[0]).toBeDisabled();

    mocks.formStatus.pending = false;
    mocks.createState.current = { status: "success", messageFa: documentsCopy.views.createSuccess };
    mocks.actionCallIndex = 0;
    rerender(<DocumentCustomViewManagement customViews={customViews} filters={filters} enabled />);
    expect(screen.getAllByText(documentsCopy.views.createSuccess)[0]).toHaveAttribute("aria-live", "polite");

    mocks.updateState.current = { status: "error", messageFa: "عنوان نما معتبر نیست." };
    mocks.actionCallIndex = 0;
    rerender(<DocumentCustomViewManagement customViews={customViews} filters={filters} enabled />);
    expect(screen.getAllByText("عنوان نما معتبر نیست.")[0]).toHaveAttribute("aria-live", "polite");

    mocks.deleteState.current = { status: "success", messageFa: documentsCopy.views.deleteSuccess };
    mocks.actionCallIndex = 0;
    rerender(<DocumentCustomViewManagement customViews={customViews} filters={filters} enabled />);
    expect(screen.getAllByText(documentsCopy.views.deleteSuccess)[0]).toHaveAttribute("aria-live", "polite");
  });

  it("renders selected custom view values and hidden filters", () => {
    render(<DocumentCustomViewManagement customViews={customViews} filters={filters} enabled />);

    const updateForm = screen.getByRole("form", { name: documentsCopy.views.updateSubmit });
    expect(within(updateForm).getByRole("combobox", { name: documentsCopy.views.selected })).toHaveValue(customViews[0].id);
    expect(within(updateForm).getByLabelText(documentsCopy.views.label)).toHaveValue(customViews[0].label);

    const hiddenQuery = within(screen.getByRole("form", { name: documentsCopy.views.createSubmit })).getByDisplayValue(filters.query ?? "");
    expect(hiddenQuery).toHaveAttribute("name", "query");
  });
});

const customViews: DocumentCustomView[] = [
  {
    id: "view-open-requests",
    label: "درخواست‌های باز",
    description: "نمایی برای درخواست‌های باز",
    filters: {
      category: "contract",
      archiveState: "active",
      owner: "user@example.com",
      folder: "قراردادها",
      tag: "فوری",
      classification: "class-contracts",
      query: "قرارداد",
      retentionFrom: "2025-01-01",
      retentionTo: "2025-12-31",
      sortBy: "updatedAt",
      sortDir: "desc",
    },
    documentCount: 8,
    isDefault: false,
    isShared: true,
  },
  {
    id: "view-audit",
    label: "بازبینی",
    description: "نمایی برای بازبینی",
    filters: {
      category: "technical",
      archiveState: "inactive",
      owner: "audit@example.com",
      folder: "ممیزی",
      tag: "بازبینی",
      classification: "class-operations",
      query: "بازبینی",
      retentionFrom: "2024-01-01",
      retentionTo: "2024-12-31",
      sortBy: "name",
      sortDir: "asc",
    },
    documentCount: 3,
    isDefault: false,
    isShared: false,
  },
];

const filters: DocumentsList["filters"] = {
  view: "view-open-requests",
  category: "contract",
  archiveState: "active",
  owner: "user@example.com",
  folder: "قراردادها",
  tag: "فوری",
  classification: "class-contracts",
  query: "قرارداد",
  retentionFrom: "2025-01-01",
  retentionTo: "2025-12-31",
  sortBy: "updatedAt",
  sortDir: "desc",
};
