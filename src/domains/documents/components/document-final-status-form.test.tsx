import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentFinalStatusForm } from "@/domains/documents/components/document-final-status-form";
import type { DocumentFinalStatusActionState } from "@/domains/documents/usecases/update-document-final-status-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  refresh: vi.fn(),
  actionState: {
    current: { status: "idle" } as DocumentFinalStatusActionState,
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

describe("DocumentFinalStatusForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.formAction.mockReset();
    mocks.refresh.mockReset();
    mocks.actionState.current = { status: "idle" };
    mocks.formStatus.pending = false;
  });

  it("renders fields enabled and shows policy when enabled", () => {
    render(<DocumentFinalStatusForm document={sampleDocument} enabled />);

    expect(screen.getByLabelText(documentsCopy.finalStatusControl.targetStatus)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.finalStatusControl.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.finalStatusControl.submit })).toBeEnabled();
    expect(screen.getByText(documentsCopy.finalStatusControl.policy)).toBeVisible();
    expect(screen.getByRole("form", { name: documentsCopy.finalStatusControl.title })).toBeVisible();
  });

  it("disables fields and shows disabled reason when not enabled", () => {
    render(
      <DocumentFinalStatusForm
        document={sampleDocument}
        enabled={false}
        disabledReasonFa={documentsCopy.finalStatusControl.disabled}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.finalStatusControl.targetStatus)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.finalStatusControl.reason)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.finalStatusControl.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.finalStatusControl.disabled)).toBeVisible();
  });

  it("shows pending state on the submit button while submitting", () => {
    mocks.formStatus.pending = true;

    render(<DocumentFinalStatusForm document={sampleDocument} enabled />);

    expect(screen.getByRole("button", { name: documentsCopy.finalStatusControl.pending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("displays success message after successful submit", () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.finalStatusControl.success,
    };

    render(<DocumentFinalStatusForm document={sampleDocument} enabled />);

    expect(screen.getByText(documentsCopy.finalStatusControl.success)).toBeVisible();
    expect(screen.getByRole("button", { name: documentsCopy.finalStatusControl.submit })).toBeEnabled();
  });

  it("refreshes the detail route after a successful final-status change", async () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.finalStatusControl.success,
    };

    render(<DocumentFinalStatusForm document={sampleDocument} enabled />);

    await waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(1));
    expect(screen.getByText(documentsCopy.finalStatusControl.success)).toBeVisible();
  });

  it("displays error message and keeps fields enabled after failed submit", () => {
    mocks.actionState.current = {
      status: "error",
      messageFa: "دلیل تغییر وضعیت نهایی الزامی است.",
    };

    render(<DocumentFinalStatusForm document={sampleDocument} enabled />);

    expect(screen.getByText("دلیل تغییر وضعیت نهایی الزامی است.")).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.finalStatusControl.targetStatus)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.finalStatusControl.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.finalStatusControl.submit })).toBeEnabled();
  });

  it("renders current document final status as default value", () => {
    render(<DocumentFinalStatusForm document={sampleDocument} enabled />);

    const statusSelect = screen.getByLabelText(documentsCopy.finalStatusControl.targetStatus) as HTMLSelectElement;
    expect(statusSelect.value).toBe("final");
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
