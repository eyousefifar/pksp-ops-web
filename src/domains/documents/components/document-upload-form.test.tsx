import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentUploadForm } from "@/domains/documents/components/document-upload-form";
import type { DocumentUploadActionState } from "@/domains/documents/usecases/upload-document-version-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  refresh: vi.fn(),
  uploadActionState: {
    current: { status: "idle" } as DocumentUploadActionState,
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
    useActionState: vi.fn(() => [mocks.uploadActionState.current, mocks.formAction]),
  };
});

vi.mock("react-dom", async () => {
  const actual = await vi.importActual<typeof import("react-dom")>("react-dom");

  return {
    ...actual,
    useFormStatus: () => ({ pending: false }),
  };
});

describe("DocumentUploadForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.formAction.mockReset();
    mocks.refresh.mockReset();
    mocks.uploadActionState.current = { status: "idle" };
  });

  it("does not refresh the detail route before a successful upload", () => {
    render(<DocumentUploadForm documentName="DOC-0042" enabled isFirstVersion />);

    expect(mocks.refresh).not.toHaveBeenCalled();
    expect(screen.getByText(documentsCopy.upload.noFile)).toBeVisible();
  });

  it("refreshes the detail route and keeps Persian version feedback after a successful upload", async () => {
    mocks.uploadActionState.current = {
      status: "success",
      messageFa: documentsCopy.upload.firstVersionSuccess,
      uploadedVersion: {
        id: "DOC-0042-V1",
        version: "v1.0",
        isCurrent: true,
        fileName: "quality.pdf",
        uploadedAt: "2026-06-03T11:00:00+03:30",
      },
    };

    render(<DocumentUploadForm documentName="DOC-0042" enabled isFirstVersion />);

    await waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(1));
    expect(screen.getByText(documentsCopy.upload.firstVersionSuccess)).toBeVisible();
    expect(screen.getByText("نسخه ثبت‌شده: v1.0 · نسخه جاری")).toBeVisible();
    expect(screen.getByText(documentsCopy.upload.noFile)).toBeVisible();
  });
});
