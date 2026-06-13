import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentRetentionDisposalForm } from "@/domains/documents/components/document-retention-disposal-form";
import type { DocumentRetentionDisposalActionState } from "@/domains/documents/usecases/request-document-retention-disposal-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  actionState: {
    current: { status: "idle" } as DocumentRetentionDisposalActionState,
  },
  formStatus: {
    pending: false,
  },
  router: {
    refresh: vi.fn(),
  },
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

vi.mock("next/navigation", () => ({
  useRouter: () => mocks.router,
}));

describe("DocumentRetentionDisposalForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.formAction.mockReset();
    mocks.router.refresh.mockReset();
    mocks.actionState.current = { status: "idle" };
    mocks.formStatus.pending = false;
  });

  it("renders fields enabled and shows policy when enabled", () => {
    render(<DocumentRetentionDisposalForm document={sampleDocument} enabled />);

    expect(screen.getByLabelText(documentsCopy.retentionDisposal.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.retentionDisposal.submit })).toBeEnabled();
    expect(screen.getByText(documentsCopy.retentionDisposal.policy)).toBeVisible();
    expect(screen.getByRole("form", { name: documentsCopy.retentionDisposal.title })).toBeVisible();
  });

  it("disables fields and shows disabled reason when not enabled", () => {
    render(
      <DocumentRetentionDisposalForm
        document={sampleDocument}
        enabled={false}
        disabledReasonFa={documentsCopy.retentionDisposal.disabled}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.retentionDisposal.reason)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.retentionDisposal.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.retentionDisposal.disabled)).toBeVisible();
  });

  it("shows pending state on the submit button while submitting", () => {
    mocks.formStatus.pending = true;

    render(<DocumentRetentionDisposalForm document={sampleDocument} enabled />);

    expect(screen.getByRole("button", { name: documentsCopy.retentionDisposal.pending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("displays success message after successful submit", () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.retentionDisposal.success,
    };

    render(<DocumentRetentionDisposalForm document={sampleDocument} enabled />);

    expect(screen.getByText(documentsCopy.retentionDisposal.success)).toBeVisible();
    expect(screen.getByRole("button", { name: documentsCopy.retentionDisposal.submit })).toBeEnabled();
  });

  it("refreshes the router once on success so the detail page reflects updated state", () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.retentionDisposal.success,
    };

    render(<DocumentRetentionDisposalForm document={sampleDocument} enabled />);

    expect(mocks.router.refresh).toHaveBeenCalledTimes(1);
  });

  it("displays error message and keeps fields enabled after failed submit", () => {
    mocks.actionState.current = {
      status: "error",
      messageFa: "دلیل درخواست امحا الزامی است.",
    };

    render(<DocumentRetentionDisposalForm document={sampleDocument} enabled />);

    expect(screen.getByText("دلیل درخواست امحا الزامی است.")).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.retentionDisposal.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.retentionDisposal.submit })).toBeEnabled();
  });

  it("renders hidden submission values the action needs", () => {
    render(<DocumentRetentionDisposalForm document={sampleDocument} enabled />);

    const documentNameInput = screen.getByDisplayValue(sampleDocument.name);
    expect(documentNameInput).toHaveAttribute("type", "hidden");
    expect(documentNameInput).toHaveAttribute("name", "documentName");

    const archiveStateInput = screen.getByDisplayValue(sampleDocument.archiveState);
    expect(archiveStateInput).toHaveAttribute("type", "hidden");
    expect(archiveStateInput).toHaveAttribute("name", "archiveState");

    const retentionAtInput = screen.getByDisplayValue(sampleDocument.retentionAt ?? "");
    expect(retentionAtInput).toHaveAttribute("type", "hidden");
    expect(retentionAtInput).toHaveAttribute("name", "retentionAt");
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
  archiveState: "inactive" as const,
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
