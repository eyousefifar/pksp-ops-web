import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentOcrPanel } from "@/domains/documents/components/document-ocr-panel";
import type { DocumentOcr } from "@/domains/documents/model";
import type { DocumentOcrRequestActionState } from "@/domains/documents/usecases/request-document-ocr-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  actionState: {
    current: { status: "idle" } as DocumentOcrRequestActionState,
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
    useFormStatus: () => ({ pending: false }),
  };
});

describe("DocumentOcrPanel", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.formAction.mockReset();
    mocks.actionState.current = { status: "idle" };
  });

  it("renders disabled state with fixture mode explanation", () => {
    render(<DocumentOcrPanel documentName="DOC-0008" ocr={readyOcr} enabled={false} disabledReasonFa={documentsCopy.ocr.disabled} />);

    expect(screen.getAllByText(documentsCopy.ocrStatus.ready)).toHaveLength(2);
    expect(screen.getByLabelText(documentsCopy.ocr.reason)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.ocr.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.ocr.disabled)).toBeVisible();
  });

  it("renders ready OCR with extracted text, confidence, and language", () => {
    render(<DocumentOcrPanel documentName="DOC-0008" ocr={readyOcr} enabled />);

    expect(screen.getAllByText(documentsCopy.ocrStatus.ready)).toHaveLength(2);
    expect(screen.getByText(documentsCopy.ocr.statusHint.ready)).toBeVisible();
    expect(screen.getByText("fa")).toBeVisible();
    expect(screen.getByText("۹۱٪")).toBeVisible();
    expect(screen.getByText(readyOcr.textExcerpt!)).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.ocr.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.ocr.submit })).toBeEnabled();
  });

  it("renders pending OCR with processing explanation and disables form", () => {
    render(<DocumentOcrPanel documentName="DOC-0008" ocr={pendingOcr} enabled={false} disabledReasonFa={documentsCopy.ocr.disabled} />);

    expect(screen.getAllByText(documentsCopy.ocrStatus.pending)).toHaveLength(2);
    expect(screen.getByText(documentsCopy.ocr.statusHint.pending)).toBeVisible();
    expect(screen.getAllByText("ثبت نشده")).toHaveLength(3);
    expect(screen.getByText(documentsCopy.ocr.noText)).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.ocr.reason)).toBeDisabled();
  });

  it("renders failed OCR with retry guidance and manual fallback", () => {
    render(<DocumentOcrPanel documentName="DOC-0008" ocr={failedOcr} enabled />);

    expect(screen.getAllByText(documentsCopy.ocrStatus.failed)).toHaveLength(2);
    expect(screen.getByText(documentsCopy.ocr.statusHint.failed)).toBeVisible();
    expect(screen.getByText(documentsCopy.ocr.manualFallback)).toBeVisible();
  });

  it("renders manual_required OCR with fallback guidance", () => {
    render(<DocumentOcrPanel documentName="DOC-0008" ocr={manualRequiredOcr} enabled />);

    expect(screen.getAllByText(documentsCopy.ocrStatus.manual_required)).toHaveLength(2);
    expect(screen.getByText(documentsCopy.ocr.statusHint.manual_required)).toBeVisible();
    expect(screen.getByText(documentsCopy.ocr.manualFallback)).toBeVisible();
  });

  it("renders not_requested OCR with guidance and empty excerpt", () => {
    render(<DocumentOcrPanel documentName="DOC-0008" ocr={notRequestedOcr} enabled />);

    expect(screen.getAllByText(documentsCopy.ocrStatus.not_requested)).toHaveLength(2);
    expect(screen.getByText(documentsCopy.ocr.statusHint.not_requested)).toBeVisible();
    expect(screen.getByText(documentsCopy.ocr.noText)).toBeVisible();
    expect(screen.getByText(documentsCopy.ocr.manualFallback)).toBeVisible();
  });

  it("shows success message after successful OCR request", () => {
    mocks.actionState.current = { status: "success", messageFa: documentsCopy.ocr.success };

    render(<DocumentOcrPanel documentName="DOC-0008" ocr={notRequestedOcr} enabled />);

    expect(screen.getByText(documentsCopy.ocr.success)).toBeVisible();
  });

  it("shows error message after failed OCR request", () => {
    mocks.actionState.current = { status: "error", messageFa: "خطای نمونه" };

    render(<DocumentOcrPanel documentName="DOC-0008" ocr={failedOcr} enabled />);

    expect(screen.getByText("خطای نمونه")).toBeVisible();
  });

  it("renders disabled OCR status without form when feature is disabled", () => {
    render(<DocumentOcrPanel documentName="DOC-0008" ocr={disabledOcr} enabled={false} disabledReasonFa={documentsCopy.ocr.disabled} />);

    expect(screen.getAllByText(documentsCopy.ocrStatus.disabled)).toHaveLength(2);
    expect(screen.getByText(documentsCopy.ocr.statusHint.disabled)).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.ocr.reason)).toBeDisabled();
  });
});

const readyOcr: DocumentOcr = {
  status: "ready",
  textExcerpt: "مصوبات کمیته خرید: پیگیری تامین پمپ‌ها، تکمیل پیوست فنی.",
  language: "fa",
  confidence: 0.91,
  updatedAt: "2026-06-02T09:30:00+03:30",
};

const pendingOcr: DocumentOcr = {
  status: "pending",
  textExcerpt: null,
  language: null,
  confidence: null,
  updatedAt: null,
};

const failedOcr: DocumentOcr = {
  status: "failed",
  textExcerpt: null,
  language: null,
  confidence: null,
  updatedAt: null,
};

const manualRequiredOcr: DocumentOcr = {
  status: "manual_required",
  textExcerpt: null,
  language: "fa",
  confidence: null,
  updatedAt: null,
};

const notRequestedOcr: DocumentOcr = {
  status: "not_requested",
  textExcerpt: null,
  language: null,
  confidence: null,
  updatedAt: null,
};

const disabledOcr: DocumentOcr = {
  status: "disabled",
  textExcerpt: null,
  language: null,
  confidence: null,
  updatedAt: null,
};
