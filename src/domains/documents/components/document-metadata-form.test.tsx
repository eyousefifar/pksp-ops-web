import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentMetadataForm } from "@/domains/documents/components/document-metadata-form";
import type { DocumentMetadataActionState } from "@/domains/documents/usecases/update-document-metadata-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  refresh: vi.fn(),
  actionState: {
    current: { status: "idle" } as DocumentMetadataActionState,
  },
  formStatus: {
    pending: false,
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mocks.refresh,
  }),
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");

  return {
    ...actual,
    useActionState: vi.fn(() => [mocks.actionState.current, mocks.formAction]),
  };
});

vi.mock("react-dom", async () => {
  const actual = await vi.importActual<typeof import("react-dom")>("react-dom");

  return {
    ...actual,
    useFormStatus: () => ({ pending: mocks.formStatus.pending }),
  };
});

describe("DocumentMetadataForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.formAction.mockReset();
    mocks.refresh.mockReset();
    mocks.actionState.current = { status: "idle" };
    mocks.formStatus.pending = false;
  });

  it("renders fields enabled and shows accessible form when enabled", () => {
    render(<DocumentMetadataForm document={sampleDocument} enabled />);

    expect(screen.getByRole("form", { name: documentsCopy.metadataEdit.manageA11y })).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.title)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.table.category)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.table.owner)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.department)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.folder)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.classification)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.project)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.relatedRecord)).toBeEnabled();
    expect(screen.getByLabelText("برچسب‌ها")).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.description)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.impactNote)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.metadataEdit.submit })).toBeEnabled();
    expect(screen.getByText(documentsCopy.metadataEdit.limitsHelp)).toBeVisible();
    expect(screen.getByText(documentsCopy.metadataEdit.tagsHelp)).toBeVisible();
  });

  it("disables fields and shows disabled reason when not enabled", () => {
    render(
      <DocumentMetadataForm
        document={sampleDocument}
        enabled={false}
        disabledReasonFa={documentsCopy.detail.disabledMetadataEdit}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.metadataEdit.title)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.table.category)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.table.owner)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.department)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.folder)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.classification)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.project)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.relatedRecord)).toBeDisabled();
    expect(screen.getByLabelText("برچسب‌ها")).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.description)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.impactNote)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.metadataEdit.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.detail.disabledMetadataEdit)).toBeVisible();
  });

  it("shows locked field message and disabled state for non-editable fields when enabled", () => {
    const documentWithLockedFields = {
      ...sampleDocument,
      editableMetadataFields: {
        title: true,
        category: false,
        owner: true,
        department: false,
        folder: true,
        classification: false,
        project: true,
        tags: false,
        description: true,
        relatedRecord: false,
        impactNote: true,
      },
    };

    render(<DocumentMetadataForm document={documentWithLockedFields} enabled />);

    expect(screen.getByLabelText(documentsCopy.metadataEdit.title)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.table.category)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.table.owner)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.department)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.folder)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.classification)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.project)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.relatedRecord)).toBeDisabled();
    expect(screen.getByLabelText("برچسب‌ها")).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.description)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.impactNote)).toBeEnabled();

    const lockedMessages = screen.getAllByText(documentsCopy.metadataEdit.lockedField);
    expect(lockedMessages).toHaveLength(5);
  });

  it("shows no editable fields message when all fields are locked but form is enabled", () => {
    const documentWithNoEditableFields = {
      ...sampleDocument,
      editableMetadataFields: {
        title: false,
        category: false,
        owner: false,
        department: false,
        folder: false,
        classification: false,
        project: false,
        tags: false,
        description: false,
        relatedRecord: false,
        impactNote: false,
      },
    };

    render(<DocumentMetadataForm document={documentWithNoEditableFields} enabled />);

    expect(screen.getByText(documentsCopy.metadataEdit.noEditableFields)).toBeVisible();
    expect(screen.getByRole("button", { name: documentsCopy.metadataEdit.submit })).toBeDisabled();
  });

  it("shows pending state on the submit button while submitting", () => {
    mocks.formStatus.pending = true;

    render(<DocumentMetadataForm document={sampleDocument} enabled />);

    expect(screen.getByRole("button", { name: documentsCopy.metadataEdit.pending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("displays success message after successful submit", () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.metadataEdit.success,
    };

    render(<DocumentMetadataForm document={sampleDocument} enabled />);

    expect(screen.getByText(documentsCopy.metadataEdit.success)).toBeVisible();
    expect(screen.getByRole("button", { name: documentsCopy.metadataEdit.submit })).toBeEnabled();
  });

  it("refreshes the page after successful submit", async () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.metadataEdit.success,
    };

    render(<DocumentMetadataForm document={sampleDocument} enabled />);

    await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
  });

  it("displays error message and keeps fields enabled after failed submit", () => {
    mocks.actionState.current = {
      status: "error",
      messageFa: "عنوان مستند الزامی است.",
    };

    render(<DocumentMetadataForm document={sampleDocument} enabled />);

    expect(screen.getByText("عنوان مستند الزامی است.")).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.title)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.metadataEdit.submit })).toBeEnabled();
  });

  it("renders hidden inputs for locked fields with correct values", () => {
    const documentWithLockedFields = {
      ...sampleDocument,
      editableMetadataFields: {
        title: false,
        category: true,
        owner: false,
        department: true,
        folder: false,
        classification: true,
        project: false,
        tags: false,
        description: true,
        relatedRecord: false,
        impactNote: true,
      },
    };

    const { container } = render(<DocumentMetadataForm document={documentWithLockedFields} enabled />);

    const hiddenInputs = container.querySelectorAll('input[type="hidden"]');
    const hiddenValues = Array.from(hiddenInputs).map((input) => ({
      name: (input as HTMLInputElement).name,
      value: (input as HTMLInputElement).value,
    }));

    expect(hiddenValues).toContainEqual({ name: "documentName", value: "DOC-0042" });
    expect(hiddenValues).toContainEqual({ name: "title", value: "قرارداد نمونه" });
    expect(hiddenValues).toContainEqual({ name: "owner", value: "دبیرخانه" });
    expect(hiddenValues).toContainEqual({ name: "folder", value: "قراردادها" });
    expect(hiddenValues).toContainEqual({ name: "project", value: "" });
    expect(hiddenValues).toContainEqual({ name: "tagsText", value: "برچسب ۱" });
    expect(hiddenValues).toContainEqual({ name: "relatedRecord", value: "" });
  });
});

const sampleDocument = {
  name: "DOC-0042",
  title: "قرارداد نمونه",
  category: "contract" as const,
  owner: "دبیرخانه",
  department: "فنی",
  project: null,
  folder: "قراردادها",
  classification: "طبقه‌بندی نمونه",
  tags: ["برچسب ۱"],
  finalStatus: "final" as const,
  archiveState: "active" as const,
  version: "v1.0",
  fileType: "PDF",
  fileSizeLabel: "۲.۴ MB",
  updatedAt: "2026-06-02T09:15:00+03:30",
  retentionAt: "2031-06-02T00:00:00",
  href: "/documents/DOC-0042",
  capabilities: {
    canDownload: true,
    canExport: true,
    canChangeArchiveState: true,
    canUpdateTags: true,
  },
  description: "توضیح نمونه",
  relatedRecord: null,
  impactNote: null,
  canUploadVersion: true,
  canDownload: true,
  canEditMetadata: true,
  canChangeArchiveState: true,
  canChangeFinalStatus: true,
  canRestoreVersion: true,
  canShareDocument: true,
  canRevokeDocumentShare: true,
  canCommentDocument: true,
  canResolveDocumentComment: true,
  canRequestOcr: true,
  canApplyDigitalStamp: true,
  canReverseDigitalStamp: true,
  canRequestRetentionDisposal: true,
  editableMetadataFields: {
    title: true,
    category: true,
    owner: true,
    department: true,
    project: true,
    folder: true,
    classification: true,
    tags: true,
    description: true,
    relatedRecord: true,
    impactNote: true,
  },
  versions: [],
  activity: [],
  workflowHistory: [],
  shares: [],
  comments: [],
  ocr: {
    status: "disabled" as const,
    textExcerpt: null,
    language: null,
    confidence: null,
    updatedAt: null,
  },
  digitalStamps: [],
  appliedDigitalStamp: null,
  coEditing: {
    status: "versioned_upload" as const,
    provider: null,
    sessionId: null,
    activeEditors: [],
    lockedBy: null,
    lockedAt: null,
    launchHref: null,
    message: null,
  },
};
