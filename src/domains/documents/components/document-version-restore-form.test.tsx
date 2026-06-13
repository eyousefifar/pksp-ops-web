import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentVersionRestoreForm } from "@/domains/documents/components/document-version-restore-form";
import type { DocumentVersion } from "@/domains/documents/model";
import type { DocumentVersionRestoreActionState } from "@/domains/documents/usecases/restore-document-version-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  refresh: vi.fn(),
  actionState: {
    current: { status: "idle" } as DocumentVersionRestoreActionState,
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

describe("DocumentVersionRestoreForm", () => {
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
    render(<DocumentVersionRestoreForm documentName="DOC-0008" versions={versions} enabled />);

    expect(screen.getByLabelText(documentsCopy.versionRestore.targetVersion)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.versionRestore.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.versionRestore.submit })).toBeEnabled();
    expect(screen.getByText(documentsCopy.versionRestore.policy)).toBeVisible();
    expect(screen.getByRole("form", { name: documentsCopy.versionRestore.title })).toBeVisible();
  });

  it("disables fields and shows disabled reason when not enabled", () => {
    render(
      <DocumentVersionRestoreForm
        documentName="DOC-0008"
        versions={versions}
        enabled={false}
        disabledReasonFa={documentsCopy.versionRestore.disabled}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.versionRestore.targetVersion)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.versionRestore.reason)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.versionRestore.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.versionRestore.disabled)).toBeVisible();
  });

  it("shows pending state on the submit button while submitting", () => {
    mocks.formStatus.pending = true;

    render(<DocumentVersionRestoreForm documentName="DOC-0008" versions={versions} enabled />);

    expect(screen.getByRole("button", { name: documentsCopy.versionRestore.pending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("displays success message after successful submit", () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.versionRestore.success,
    };

    render(<DocumentVersionRestoreForm documentName="DOC-0008" versions={versions} enabled />);

    expect(screen.getByText(documentsCopy.versionRestore.success)).toBeVisible();
    expect(screen.getByRole("button", { name: documentsCopy.versionRestore.submit })).toBeEnabled();
  });

  it("displays error message and keeps fields enabled after failed submit", () => {
    mocks.actionState.current = {
      status: "error",
      messageFa: "دلیل بازیابی نسخه الزامی است.",
    };

    render(<DocumentVersionRestoreForm documentName="DOC-0008" versions={versions} enabled />);

    expect(screen.getByText("دلیل بازیابی نسخه الزامی است.")).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.versionRestore.targetVersion)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.versionRestore.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.versionRestore.submit })).toBeEnabled();
  });

  it("renders hidden submission values the action needs", () => {
    render(<DocumentVersionRestoreForm documentName="DOC-0008" versions={versions} enabled />);

    const form = screen.getByRole("form", { name: documentsCopy.versionRestore.title });
    const documentNameInput = form.querySelector('input[name="documentName"]') as HTMLInputElement;
    const versionLabelInput = form.querySelector('input[name="versionLabel"]') as HTMLInputElement;
    const versionSelect = screen.getByLabelText(documentsCopy.versionRestore.targetVersion) as HTMLSelectElement;

    expect(documentNameInput.value).toBe("DOC-0008");
    expect(versionSelect.value).toBe("DOC-0008-previous");
    expect(versionLabelInput.value).toBe("v1.0");
  });

  it("refreshes the detail route after a successful restore request", async () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.versionRestore.success,
    };

    render(<DocumentVersionRestoreForm documentName="DOC-0008" versions={versions} enabled />);

    await waitFor(() => expect(mocks.refresh).toHaveBeenCalledTimes(1));
    expect(screen.getByText(documentsCopy.versionRestore.success)).toBeVisible();
    expect(screen.getByRole("button", { name: documentsCopy.versionRestore.submit })).toBeEnabled();
  });
});

const versions: DocumentVersion[] = [
  {
    id: "DOC-0008-current",
    version: "v1.2",
    fileName: "DOC-0008.pdf",
    fileType: "PDF",
    fileSizeLabel: "۲.۴ MB",
    author: "دبیرخانه",
    uploadedAt: "2026-06-02T09:15:00+03:30",
    comment: "نسخه جاری",
    isCurrent: true,
    scanStatus: "clean",
    previewHref: "/api/documents/DOC-0008/preview?version=v1.2",
    downloadHref: "/api/documents/DOC-0008/download?version=v1.2",
  },
  {
    id: "DOC-0008-previous",
    version: "v1.0",
    fileName: "DOC-0008-previous.pdf",
    fileType: "PDF",
    fileSizeLabel: "۲.۴ MB",
    author: "دبیرخانه",
    uploadedAt: "2026-05-20T10:00:00+03:30",
    comment: "نسخه قبلی",
    isCurrent: false,
    scanStatus: "clean",
    previewHref: "/api/documents/DOC-0008/preview?version=v1.0",
    downloadHref: "/api/documents/DOC-0008/download?version=v1.0",
  },
];
