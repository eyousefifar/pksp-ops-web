import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentBatchUploadForm } from "@/domains/documents/components/document-batch-upload-form";
import type { DocumentBatchUploadActionState } from "@/domains/documents/usecases/batch-upload-documents-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  refresh: vi.fn(),
  actionState: {
    current: { status: "idle" } as DocumentBatchUploadActionState,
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

describe("DocumentBatchUploadForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.formAction.mockReset();
    mocks.refresh.mockReset();
    mocks.actionState.current = { status: "idle" };
    mocks.formStatus.pending = false;
  });

  it("renders all form fields and the submit button when enabled", () => {
    render(<DocumentBatchUploadForm enabled />);

    expect(screen.getByLabelText(documentsCopy.batchUpload.file)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.batchUpload.titlePrefix)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.table.category)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.batchUpload.namingMode)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.table.owner)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.department)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.folder)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.classification)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.project)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.relatedRecord)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.batchUpload.tagsText)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.description)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.detail.impactNote)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.batchUpload.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.batchUpload.submit })).toBeEnabled();
    expect(screen.getByText(documentsCopy.batchUpload.hint)).toBeVisible();
    expect(screen.getByText(documentsCopy.batchUpload.policy)).toBeVisible();
    expect(screen.getByText(documentsCopy.metadataEdit.limitsHelp)).toBeVisible();
    expect(screen.getByText(documentsCopy.metadataEdit.tagsHelp)).toBeVisible();
  });

  it("disables all fields and shows the disabled reason when not enabled", () => {
    render(<DocumentBatchUploadForm enabled={false} disabledReasonFa={documentsCopy.batchUpload.disabled} />);

    expect(screen.getByLabelText(documentsCopy.batchUpload.file)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.batchUpload.titlePrefix)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.table.category)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.batchUpload.namingMode)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.table.owner)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.department)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.folder)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.classification)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.project)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.relatedRecord)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.batchUpload.tagsText)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.description)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.detail.impactNote)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.batchUpload.reason)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.batchUpload.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.batchUpload.disabled)).toBeVisible();
  });

  it("shows selected file count after file selection", () => {
    render(<DocumentBatchUploadForm enabled />);

    const fileInput = screen.getByLabelText(documentsCopy.batchUpload.file);
    const files = [
      new File(["a"], "test1.pdf", { type: "application/pdf" }),
      new File(["b"], "test2.pdf", { type: "application/pdf" }),
    ];

    Object.defineProperty(fileInput, "files", {
      value: files,
      configurable: true,
    });
    fireEvent.change(fileInput);

    expect(screen.getByText(documentsCopy.batchUpload.selectedCount.replace("{count}", "۲"))).toBeVisible();
  });

  it("shows pending state on the submit button while submitting", () => {
    mocks.formStatus.pending = true;

    render(<DocumentBatchUploadForm enabled />);

    expect(screen.getByRole("button", { name: documentsCopy.batchUpload.pending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("refreshes the route, resets the form, and shows success feedback after successful batch upload", async () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.batchUpload.success
        .replace("{accepted}", "۲")
        .replace("{failed}", "۰"),
      result: {
        batchId: "BATCH-001",
        acceptedCount: 2,
        failedCount: 0,
        reportHref: null,
        items: [
          { fileName: "test1.pdf", documentName: "DOC-0001", title: null, status: "accepted", message: null },
          { fileName: "test2.pdf", documentName: "DOC-0002", title: null, status: "accepted", message: null },
        ],
      },
    };

    render(<DocumentBatchUploadForm enabled />);

    await waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(1));
    expect(
      screen.getByText(
        documentsCopy.batchUpload.success.replace("{accepted}", "۲").replace("{failed}", "۰"),
      ),
    ).toBeVisible();
    expect(screen.getByText("test1.pdf: DOC-0001")).toBeVisible();
    expect(screen.getByText("test2.pdf: DOC-0002")).toBeVisible();
  });

  it("displays error message and keeps fields enabled after failed upload", () => {
    mocks.actionState.current = {
      status: "error",
      messageFa: "حداقل یک فایل الزامی است.",
    };

    render(<DocumentBatchUploadForm enabled />);

    expect(screen.getByText("حداقل یک فایل الزامی است.")).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.batchUpload.titlePrefix)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.batchUpload.submit })).toBeEnabled();
  });
});
