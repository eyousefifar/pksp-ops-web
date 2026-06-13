import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentCommentsPanel } from "@/domains/documents/components/document-comments-panel";
import type { DocumentComment } from "@/domains/documents/model";
import type { DocumentCommentActionState } from "@/domains/documents/usecases/add-document-comment-action";
import type { DocumentCommentResolveActionState } from "@/domains/documents/usecases/resolve-document-comment-action";

const mocks = vi.hoisted(() => ({
  addAction: vi.fn(),
  resolveAction: vi.fn(),
  refresh: vi.fn(),
  addState: {
    current: { status: "idle" } as DocumentCommentActionState,
  },
  resolveState: {
    current: { status: "idle" } as DocumentCommentResolveActionState,
  },
  formStatus: {
    pending: false,
  },
  actionCallIndex: 0,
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
    useActionState: vi.fn(() => {
      const result = mocks.actionCallIndex === 0 ? [mocks.addState.current, mocks.addAction] : [mocks.resolveState.current, mocks.resolveAction];
      mocks.actionCallIndex += 1;
      return result as [DocumentCommentActionState | DocumentCommentResolveActionState, typeof mocks.addAction | typeof mocks.resolveAction];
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

describe("DocumentCommentsPanel", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.addAction.mockReset();
    mocks.resolveAction.mockReset();
    mocks.refresh.mockReset();
    mocks.addState.current = { status: "idle" };
    mocks.resolveState.current = { status: "idle" };
    mocks.formStatus.pending = false;
    mocks.actionCallIndex = 0;
  });

  it("renders the add-comment form with the hidden document name", () => {
    render(<DocumentCommentsPanel documentName="DOC-0008" comments={[]} enabled resolveEnabled />);

    const addForm = screen.getByRole("form", { name: documentsCopy.comments.addTitle });
    expect(addForm).toBeVisible();
    expect(within(addForm).getByLabelText(documentsCopy.comments.body)).toBeEnabled();
    expect(within(addForm).getByRole("button", { name: documentsCopy.comments.submit })).toBeEnabled();
    expect(within(addForm).getByDisplayValue("DOC-0008")).toHaveAttribute("name", "documentName");
    expect(within(addForm).getByDisplayValue("DOC-0008")).toHaveAttribute("type", "hidden");
  });

  it("disables add-comment controls and shows the disabled reason", () => {
    render(
      <DocumentCommentsPanel
        documentName="DOC-0008"
        comments={[]}
        enabled={false}
        resolveEnabled={false}
        disabledReasonFa={documentsCopy.comments.disabled}
        resolveDisabledReasonFa={documentsCopy.comments.resolveDisabled}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.comments.body)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.comments.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.comments.disabled)).toBeVisible();
  });

  it("shows the add-comment pending state", () => {
    mocks.formStatus.pending = true;

    render(<DocumentCommentsPanel documentName="DOC-0008" comments={[]} enabled resolveEnabled />);

    expect(screen.getByRole("button", { name: documentsCopy.comments.pending })).toBeDisabled();
  });

  it("announces add-comment success and error states", () => {
    mocks.addState.current = { status: "success", messageFa: documentsCopy.comments.success };

    const { rerender } = render(<DocumentCommentsPanel documentName="DOC-0008" comments={[]} enabled resolveEnabled />);

    expect(screen.getByText(documentsCopy.comments.success)).toHaveAttribute("aria-live", "polite");

    mocks.addState.current = { status: "error", messageFa: "متن نظر الزامی است." };
    mocks.actionCallIndex = 0;
    rerender(<DocumentCommentsPanel documentName="DOC-0008" comments={[]} enabled resolveEnabled />);

    expect(screen.getByText("متن نظر الزامی است.")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button", { name: documentsCopy.comments.submit })).toBeEnabled();
  });

  it("refreshes the page after successful add-comment", async () => {
    mocks.addState.current = { status: "success", messageFa: documentsCopy.comments.success };

    render(<DocumentCommentsPanel documentName="DOC-0008" comments={[]} enabled resolveEnabled />);

    await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
    expect(screen.getByText(documentsCopy.comments.success)).toBeVisible();
  });

  it("renders the resolve-comment form with the hidden values", () => {
    render(<DocumentCommentsPanel documentName="DOC-0008" comments={[unresolvedComment]} enabled resolveEnabled />);

    const resolveForm = screen.getByRole("form", {
      name: `${documentsCopy.comments.resolveTitle} ${unresolvedComment.author}`,
    });
    expect(within(resolveForm).getByLabelText(documentsCopy.comments.resolveReason)).toBeEnabled();
    expect(within(resolveForm).getByRole("button", { name: documentsCopy.comments.resolveSubmit })).toBeEnabled();
    expect(within(resolveForm).getByDisplayValue("DOC-0008")).toHaveAttribute("name", "documentName");
    expect(within(resolveForm).getByDisplayValue(unresolvedComment.id)).toHaveAttribute("name", "commentId");
  });

  it("disables resolve-comment controls and shows the disabled reason", () => {
    render(
      <DocumentCommentsPanel
        documentName="DOC-0008"
        comments={[unresolvedComment]}
        enabled
        resolveEnabled={false}
        resolveDisabledReasonFa={documentsCopy.comments.resolveDisabled}
      />,
    );

    const resolveForm = screen.getByRole("form", {
      name: `${documentsCopy.comments.resolveTitle} ${unresolvedComment.author}`,
    });
    expect(within(resolveForm).getByLabelText(documentsCopy.comments.resolveReason)).toBeDisabled();
    expect(within(resolveForm).getByRole("button", { name: documentsCopy.comments.resolveSubmit })).toBeDisabled();
    expect(within(resolveForm).getByText(documentsCopy.comments.resolveDisabled)).toBeVisible();
  });

  it("shows the resolve-comment pending state", () => {
    mocks.formStatus.pending = true;

    render(<DocumentCommentsPanel documentName="DOC-0008" comments={[unresolvedComment]} enabled resolveEnabled />);

    expect(screen.getByRole("button", { name: documentsCopy.comments.resolvePending })).toBeDisabled();
  });

  it("announces resolve-comment success and error states", () => {
    mocks.resolveState.current = { status: "success", messageFa: documentsCopy.comments.resolveSuccess };

    const { rerender } = render(<DocumentCommentsPanel documentName="DOC-0008" comments={[unresolvedComment]} enabled resolveEnabled />);

    expect(screen.getByText(documentsCopy.comments.resolveSuccess)).toHaveAttribute("aria-live", "polite");

    mocks.resolveState.current = { status: "error", messageFa: "دلیل حل نظر الزامی است." };
    mocks.actionCallIndex = 0;
    rerender(<DocumentCommentsPanel documentName="DOC-0008" comments={[unresolvedComment]} enabled resolveEnabled />);

    expect(screen.getByText("دلیل حل نظر الزامی است.")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button", { name: documentsCopy.comments.resolveSubmit })).toBeEnabled();
  });

  it("refreshes the page after successful resolve-comment", async () => {
    mocks.resolveState.current = { status: "success", messageFa: documentsCopy.comments.resolveSuccess };

    render(<DocumentCommentsPanel documentName="DOC-0008" comments={[unresolvedComment]} enabled resolveEnabled />);

    screen.getByRole("form", {
      name: `${documentsCopy.comments.resolveTitle} ${unresolvedComment.author}`,
    });
    await waitFor(() => expect(mocks.refresh).toHaveBeenCalled());
    expect(screen.getByText(documentsCopy.comments.resolveSuccess)).toBeVisible();
  });
});

const unresolvedComment: DocumentComment = {
  id: "COMMENT-1",
  author: "کاربر نمونه",
  createdAt: "2026-06-05T09:30:00+03:30",
  body: "این یک نظر نمونه است.",
  mentions: ["azad"],
  resolvedAt: null,
  resolvedBy: null,
  resolveReason: null,
};
