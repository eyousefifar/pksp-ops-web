import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentsSelectableList } from "@/domains/documents/components/documents-selectable-list";
import type { DocumentsList, PkspDocument } from "@/domains/documents/model";
import type { DocumentsArchiveStateActionState } from "@/domains/documents/usecases/update-documents-archive-state-action";
import type { DocumentsTagsActionState } from "@/domains/documents/usecases/update-documents-tags-action";

const mocks = vi.hoisted(() => ({
  archiveActionState: { current: { status: "idle" } as DocumentsArchiveStateActionState },
  tagsActionState: { current: { status: "idle" } as DocumentsTagsActionState },
  archiveFormAction: vi.fn(),
  tagsFormAction: vi.fn(),
  formStatus: { pending: false },
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  let callIndex = 0;
  return {
    ...actual,
    useActionState: vi.fn(() => {
      const states = [
        [mocks.archiveActionState.current, mocks.archiveFormAction],
        [mocks.tagsActionState.current, mocks.tagsFormAction],
      ];
      const result = states[callIndex % 2];
      callIndex++;
      return result;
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

const baseDocument: PkspDocument = {
  name: "DOC-0001",
  title: "قرارداد اول",
  category: "contract",
  owner: "فنی",
  department: "فنی",
  project: null,
  folder: "قراردادها",
  classification: "داخلی",
  tags: ["خرید"],
  finalStatus: "final",
  archiveState: "active",
  version: "v1.0",
  fileType: "PDF",
  fileSizeLabel: "۱.۲ MB",
  updatedAt: "2026-06-01T10:00:00+03:30",
  retentionAt: null,
  href: "/documents/DOC-0001",
  capabilities: {
    canDownload: true,
    canExport: true,
    canChangeArchiveState: true,
    canUpdateTags: true,
  },
};

const limitedDocument: PkspDocument = {
  ...baseDocument,
  name: "DOC-0002",
  title: "قرارداد دوم",
  href: "/documents/DOC-0002",
  capabilities: {
    canDownload: true,
    canExport: false,
    canChangeArchiveState: false,
    canUpdateTags: false,
  },
};

const erpFilters: DocumentsList["filters"] = {
  sortBy: "updatedAt",
  sortDir: "desc",
};

const fixtureFilters: DocumentsList["filters"] = {
  sortBy: "name",
  sortDir: "asc",
};

describe("DocumentsSelectableList", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.archiveActionState.current = { status: "idle" };
    mocks.tagsActionState.current = { status: "idle" };
    mocks.archiveFormAction.mockReset();
    mocks.tagsFormAction.mockReset();
    mocks.formStatus.pending = false;
  });

  it("renders desktop table rows and mobile cards for each document", () => {
    render(
      <DocumentsSelectableList
        documents={[baseDocument, limitedDocument]}
        source="erpnext"
        filters={erpFilters}
      />,
    );

    // Both desktop and mobile render in jsdom (no media query support)
    expect(screen.getAllByText(baseDocument.title)).toHaveLength(2);
    expect(screen.getAllByText(limitedDocument.title)).toHaveLength(2);
  });

  it("toggles individual document selection via checkboxes", () => {
    render(
      <DocumentsSelectableList
        documents={[baseDocument, limitedDocument]}
        source="erpnext"
        filters={erpFilters}
      />,
    );

    const checkboxes = screen.getAllByLabelText(
      `${documentsCopy.bulk.selectDocument} ${baseDocument.name}`,
    );
    expect(checkboxes).toHaveLength(2); // desktop + mobile

    const desktopCheckbox = checkboxes[0] as HTMLInputElement;
    expect(desktopCheckbox.checked).toBe(false);

    fireEvent.click(desktopCheckbox);
    expect(desktopCheckbox.checked).toBe(true);

    fireEvent.click(desktopCheckbox);
    expect(desktopCheckbox.checked).toBe(false);
  });

  it("selects all documents when select-all is clicked", () => {
    render(
      <DocumentsSelectableList
        documents={[baseDocument, limitedDocument]}
        source="erpnext"
        filters={erpFilters}
      />,
    );

    const selectAllButton = screen.getByRole("button", {
      name: documentsCopy.bulk.selectAll,
    });
    fireEvent.click(selectAllButton);

    const baseCheckboxes = screen.getAllByLabelText(
      `${documentsCopy.bulk.selectDocument} ${baseDocument.name}`,
    );
    const limitedCheckboxes = screen.getAllByLabelText(
      `${documentsCopy.bulk.selectDocument} ${limitedDocument.name}`,
    );

    expect((baseCheckboxes[0] as HTMLInputElement).checked).toBe(true);
    expect((limitedCheckboxes[0] as HTMLInputElement).checked).toBe(true);
  });

  it("clears selection when clear-selection is clicked", () => {
    render(
      <DocumentsSelectableList
        documents={[baseDocument, limitedDocument]}
        source="erpnext"
        filters={erpFilters}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    const clearButtons = screen.getAllByRole("button", {
      name: documentsCopy.bulk.clearSelection,
    });
    fireEvent.click(clearButtons[0]);

    const baseCheckboxes = screen.getAllByLabelText(
      `${documentsCopy.bulk.selectDocument} ${baseDocument.name}`,
    );
    expect((baseCheckboxes[0] as HTMLInputElement).checked).toBe(false);
  });

  it("shows export links enabled for erpnext when all selected documents can export", () => {
    render(
      <DocumentsSelectableList documents={[baseDocument]} source="erpnext" filters={erpFilters} />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    const exportCsvLink = screen.getByRole("link", {
      name: documentsCopy.bulk.exportSelected,
    });
    expect(exportCsvLink).toHaveAttribute("href");
    expect(exportCsvLink).toHaveAttribute("download", "documents-export.csv");

    const exportPackageLink = screen.getByRole("link", {
      name: documentsCopy.bulk.exportPackageSelected,
    });
    expect(exportPackageLink).toHaveAttribute("href");
    expect(exportPackageLink).toHaveAttribute("download", "documents-package.zip");
  });

  it("shows disabled export buttons for fixture source", () => {
    render(
      <DocumentsSelectableList documents={[baseDocument]} source="fixture" filters={fixtureFilters} />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    const exportButtons = screen.getAllByRole("button", {
      name: documentsCopy.bulk.exportSelected,
    });
    expect(exportButtons[0]).toBeDisabled();
  });

  it("shows selection warnings when some documents cannot be exported/archived/tagged", () => {
    render(
      <DocumentsSelectableList
        documents={[baseDocument, limitedDocument]}
        source="erpnext"
        filters={erpFilters}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    expect(screen.getAllByText(documentsCopy.bulk.exportIneligible).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(documentsCopy.bulk.archiveIneligible).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(documentsCopy.bulk.tagIneligible).length).toBeGreaterThanOrEqual(1);
  });

  it("renders bulk archive form with enabled fields when selection is capable", () => {
    render(
      <DocumentsSelectableList documents={[baseDocument]} source="erpnext" filters={erpFilters} />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    expect(
      screen.getByRole("form", { name: documentsCopy.bulkArchive.title }),
    ).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.bulkArchive.targetState)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.bulkArchive.retentionAt)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.bulkArchive.reason)).toBeEnabled();
    expect(
      screen.getByRole("button", { name: documentsCopy.bulkArchive.submit }),
    ).toBeEnabled();
  });

  it("renders bulk archive form with disabled fields when no selection", () => {
    render(
      <DocumentsSelectableList documents={[baseDocument]} source="erpnext" filters={erpFilters} />,
    );

    expect(screen.getByLabelText(documentsCopy.bulkArchive.targetState)).toBeDisabled();
    expect(
      screen.getByRole("button", { name: documentsCopy.bulkArchive.submit }),
    ).toBeDisabled();
    expect(screen.getByText(documentsCopy.bulkArchive.noSelection)).toBeVisible();
  });

  it("renders bulk tags form with enabled fields when selection is capable", () => {
    render(
      <DocumentsSelectableList documents={[baseDocument]} source="erpnext" filters={erpFilters} />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    expect(
      screen.getByRole("form", { name: documentsCopy.bulkTags.title }),
    ).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.bulkTags.mode)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.bulkTags.tagsText)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.bulkTags.reason)).toBeEnabled();
    expect(
      screen.getByRole("button", { name: documentsCopy.bulkTags.submit }),
    ).toBeEnabled();
  });

  it("renders bulk tags form with disabled fields for fixture source", () => {
    render(
      <DocumentsSelectableList documents={[baseDocument]} source="fixture" filters={fixtureFilters} />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    expect(screen.getByLabelText(documentsCopy.bulkTags.mode)).toBeDisabled();
    expect(
      screen.getByRole("button", { name: documentsCopy.bulkTags.submit }),
    ).toBeDisabled();
    expect(screen.getByText(documentsCopy.bulkTags.disabled)).toBeVisible();
  });

  it("disables select-all when there are no documents", () => {
    render(<DocumentsSelectableList documents={[]} source="erpnext" filters={erpFilters} />);

    expect(
      screen.getByRole("button", { name: documentsCopy.bulk.selectAll }),
    ).toBeDisabled();
  });

  it("shows archive and tags action state messages", () => {
    mocks.archiveActionState.current = {
      status: "success",
      messageFa: documentsCopy.bulkArchive.success,
    };
    mocks.tagsActionState.current = {
      status: "error",
      messageFa: "خطای نمونه",
    };

    render(
      <DocumentsSelectableList documents={[baseDocument]} source="erpnext" filters={erpFilters} />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    expect(screen.getByText(documentsCopy.bulkArchive.success)).toBeVisible();
    expect(screen.getByText("خطای نمونه")).toBeVisible();
  });

  it("shows pending state on bulk submit buttons while submitting", () => {
    mocks.formStatus.pending = true;

    render(
      <DocumentsSelectableList documents={[baseDocument]} source="erpnext" filters={erpFilters} />,
    );

    fireEvent.click(screen.getByRole("button", { name: documentsCopy.bulk.selectAll }));

    const archiveForm = screen.getByRole("form", { name: documentsCopy.bulkArchive.title });
    const tagsForm = screen.getByRole("form", { name: documentsCopy.bulkTags.title });

    expect(
      within(archiveForm).getByRole("button", { name: documentsCopy.bulkArchive.pending }),
    ).toBeDisabled();
    expect(
      within(tagsForm).getByRole("button", { name: documentsCopy.bulkTags.pending }),
    ).toBeDisabled();
  });
});
