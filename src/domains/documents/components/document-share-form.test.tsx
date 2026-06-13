import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentShareForm } from "@/domains/documents/components/document-share-form";
import type { DocumentShare } from "@/domains/documents/model";
import type { DocumentShareActionState } from "@/domains/documents/usecases/share-document-action";
import type { DocumentShareRevokeActionState } from "@/domains/documents/usecases/revoke-document-share-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  refresh: vi.fn(),
  actionState: {
    current: { status: "idle" } as DocumentShareActionState & DocumentShareRevokeActionState,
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

describe("DocumentShareForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.formAction.mockReset();
    mocks.refresh.mockReset();
    mocks.actionState.current = { status: "idle" };
    mocks.formStatus.pending = false;
  });

  it("renders share fields enabled and shows policy when sharing is enabled", () => {
    render(<DocumentShareForm documentName="DOC-0042" shares={[]} enabled revokeEnabled />);

    expect(screen.getByLabelText(documentsCopy.share.recipient)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.share.expiresAt)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.share.message)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.share.submit })).toBeEnabled();
    expect(screen.getByText(documentsCopy.share.policy)).toBeVisible();
    expect(screen.getByText(documentsCopy.share.noActiveShares)).toBeVisible();
  });

  it("disables share fields and shows disabled reason when sharing is not enabled", () => {
    render(
      <DocumentShareForm
        documentName="DOC-0042"
        shares={[]}
        enabled={false}
        revokeEnabled={false}
        disabledReasonFa={documentsCopy.share.disabled}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.share.recipient)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.share.expiresAt)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.share.message)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.share.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.share.disabled)).toBeVisible();
  });

  it("shows pending state on the share button while submitting", () => {
    mocks.formStatus.pending = true;

    render(<DocumentShareForm documentName="DOC-0042" shares={[]} enabled revokeEnabled />);

    expect(screen.getByRole("button", { name: documentsCopy.share.pending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("displays success message and refreshes after successful share", async () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.share.success,
    };

    render(<DocumentShareForm documentName="DOC-0042" shares={[]} enabled revokeEnabled />);

    await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
    expect(screen.getByText(documentsCopy.share.success)).toBeVisible();
  });

  it("displays error message and keeps fields enabled after failed share", () => {
    mocks.actionState.current = {
      status: "error",
      messageFa: "گیرنده الزامی است.",
    };

    render(<DocumentShareForm documentName="DOC-0042" shares={[]} enabled revokeEnabled />);

    expect(screen.getByText("گیرنده الزامی است.")).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.share.recipient)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.share.submit })).toBeEnabled();
  });

  it("renders active share with revoke controls when revocation is enabled", () => {
    render(
      <DocumentShareForm
        documentName="DOC-0042"
        shares={[sampleShare]}
        enabled
        revokeEnabled
      />,
    );

    expect(screen.getByText(sampleShare.recipient)).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.share.revokeReason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.share.revokeSubmit })).toBeEnabled();
  });

  it("disables revoke controls and shows disabled reason when revocation is not enabled", () => {
    render(
      <DocumentShareForm
        documentName="DOC-0042"
        shares={[sampleShare]}
        enabled
        revokeEnabled={false}
        revokeDisabledReasonFa={documentsCopy.share.revokeDisabled}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.share.revokeReason)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.share.revokeSubmit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.share.revokeDisabled)).toBeVisible();
  });

  it("shows pending state on the revoke button while revoking", () => {
    mocks.formStatus.pending = true;

    render(
      <DocumentShareForm
        documentName="DOC-0042"
        shares={[sampleShare]}
        enabled
        revokeEnabled
      />,
    );

    expect(screen.getByRole("button", { name: documentsCopy.share.revokePending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("displays success message and refreshes after successful revoke", async () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.share.revokeSuccess,
    };

    render(
      <DocumentShareForm
        documentName="DOC-0042"
        shares={[sampleShare]}
        enabled
        revokeEnabled
      />,
    );

    const shareItem = screen.getByTestId("document-share-item");
    await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
    expect(within(shareItem).getByText(documentsCopy.share.revokeSuccess)).toBeVisible();
  });

  it("displays error message and keeps revoke fields enabled after failed revoke", () => {
    mocks.actionState.current = {
      status: "error",
      messageFa: "دلیل لغو الزامی است.",
    };

    render(
      <DocumentShareForm
        documentName="DOC-0042"
        shares={[sampleShare]}
        enabled
        revokeEnabled
      />,
    );

    const shareItem = screen.getByTestId("document-share-item");
    expect(within(shareItem).getByText("دلیل لغو الزامی است.")).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.share.revokeReason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.share.revokeSubmit })).toBeEnabled();
  });
});

const sampleShare: DocumentShare = {
  id: "share-001",
  recipient: "user@example.com",
  sharedBy: "مدیر سیستم",
  sharedAt: "2026-06-01T10:00:00+03:30",
  expiresAt: null,
  message: null,
};
