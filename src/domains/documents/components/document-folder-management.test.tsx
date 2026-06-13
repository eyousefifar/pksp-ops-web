import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentFolderManagement } from "@/domains/documents/components/document-folder-management";
import type { DocumentFolderActionState } from "@/domains/documents/usecases/manage-document-folder-action";

const mocks = vi.hoisted(() => ({
  createAction: vi.fn(),
  renameAction: vi.fn(),
  deleteAction: vi.fn(),
  createState: {
    current: { status: "idle" } as DocumentFolderActionState,
  },
  renameState: {
    current: { status: "idle" } as DocumentFolderActionState,
  },
  deleteState: {
    current: { status: "idle" } as DocumentFolderActionState,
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
            ? [mocks.renameState.current, mocks.renameAction]
            : [mocks.deleteState.current, mocks.deleteAction];
      mocks.actionCallIndex += 1;
      return result as [DocumentFolderActionState, typeof mocks.createAction | typeof mocks.renameAction | typeof mocks.deleteAction];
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

describe("DocumentFolderManagement", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.createAction.mockReset();
    mocks.renameAction.mockReset();
    mocks.deleteAction.mockReset();
    mocks.createState.current = { status: "idle" };
    mocks.renameState.current = { status: "idle" };
    mocks.deleteState.current = { status: "idle" };
    mocks.formStatus.pending = false;
    mocks.actionCallIndex = 0;
  });

  it("renders all folder forms with enabled inputs when folders exist", () => {
    render(<DocumentFolderManagement folders={folders} enabled />);

    expect(screen.getByRole("heading", { name: documentsCopy.library.manageTitle })).toBeVisible();
    expect(screen.getByRole("form", { name: documentsCopy.library.createSubmit })).toBeVisible();
    expect(screen.getByRole("form", { name: documentsCopy.library.renameSubmit })).toBeVisible();
    expect(screen.getByRole("form", { name: documentsCopy.library.deleteSubmit })).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.library.createPath)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.library.renameFrom)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.library.deletePath)).toBeEnabled();
    expect(screen.getByText(documentsCopy.library.manageHint)).toBeVisible();
    expect(screen.queryByText(documentsCopy.library.noFolders)).not.toBeInTheDocument();
  });

  it("disables forms and shows disabled copy when ERPNext is not enabled", () => {
    render(
      <DocumentFolderManagement
        folders={folders}
        enabled={false}
        disabledReasonFa={documentsCopy.library.disabled}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.library.createPath)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.library.renameFrom)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.library.deletePath)).toBeDisabled();
    expect(screen.getByText(documentsCopy.library.disabled)).toBeVisible();
  });

  it("shows the no-folders state and locks the selection forms", () => {
    render(<DocumentFolderManagement folders={[]} enabled />);

    expect(screen.getByText(documentsCopy.library.noFolders)).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.library.createPath)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.library.renameFrom)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.library.deletePath)).toBeDisabled();
  });

  it("shows pending, success, and error states for each action", () => {
    mocks.formStatus.pending = true;
    const { rerender } = render(<DocumentFolderManagement folders={folders} enabled />);
    expect(screen.getAllByRole("button")[0]).toBeDisabled();

    mocks.formStatus.pending = false;
    mocks.createState.current = { status: "success", messageFa: documentsCopy.library.createSuccess };
    mocks.actionCallIndex = 0;
    rerender(<DocumentFolderManagement folders={folders} enabled />);
    expect(screen.getAllByText(documentsCopy.library.createSuccess)[0]).toHaveAttribute("aria-live", "polite");

    mocks.renameState.current = { status: "error", messageFa: "مسیر جدید پوشه معتبر نیست." };
    mocks.actionCallIndex = 0;
    rerender(<DocumentFolderManagement folders={folders} enabled />);
    expect(screen.getAllByText("مسیر جدید پوشه معتبر نیست.")[0]).toHaveAttribute("aria-live", "polite");

    mocks.deleteState.current = { status: "success", messageFa: documentsCopy.library.deleteSuccess };
    mocks.actionCallIndex = 0;
    rerender(<DocumentFolderManagement folders={folders} enabled />);
    expect(screen.getAllByText(documentsCopy.library.deleteSuccess)[0]).toHaveAttribute("aria-live", "polite");
  });

  it("renders selected folder values in the rename and delete controls", () => {
    render(<DocumentFolderManagement folders={folders} enabled />);

    const renameForm = screen.getByRole("form", { name: documentsCopy.library.renameSubmit });
    expect(within(renameForm).getByRole("combobox", { name: documentsCopy.library.renameFrom })).toHaveValue(folders[0].path);
    expect(within(renameForm).getByLabelText(documentsCopy.library.renameTo)).toHaveValue("");

    const deleteForm = screen.getByRole("form", { name: documentsCopy.library.deleteSubmit });
    expect(within(deleteForm).getByRole("combobox", { name: documentsCopy.library.deletePath })).toHaveValue(folders[0].path);
  });
});

const folders = [
  {
    path: "پروژه‌ها / مخزن غرب",
    label: "پروژه‌ها / مخزن غرب",
    documentCount: 4,
  },
  {
    path: "مالی / پرداخت‌ها",
    label: "مالی / پرداخت‌ها",
    documentCount: 2,
  },
];
