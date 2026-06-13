import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentCreateForm } from "@/domains/documents/components/document-create-form";
import type { DocumentCreateActionState } from "@/domains/documents/usecases/create-document-action";

const mocks = vi.hoisted(() => ({
  formAction: vi.fn(),
  actionState: {
    current: { status: "idle" } as DocumentCreateActionState,
  },
  formStatus: {
    pending: false,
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

describe("DocumentCreateForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.formAction.mockReset();
    mocks.actionState.current = { status: "idle" };
  });

  it("renders all form fields and the submit button when enabled", () => {
    render(<DocumentCreateForm enabled />);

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
    expect(screen.getByRole("button", { name: documentsCopy.create.submit })).toBeEnabled();
  });

  it("disables all fields and shows the disabled reason when not enabled", () => {
    render(<DocumentCreateForm enabled={false} disabledReasonFa={documentsCopy.create.disabled} />);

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
    expect(screen.getByRole("button", { name: documentsCopy.create.submit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.create.disabled)).toBeVisible();
  });

  it("shows pending state on the submit button while submitting", () => {
    mocks.formStatus.pending = true;

    render(<DocumentCreateForm enabled />);

    expect(screen.getByRole("button", { name: documentsCopy.create.pending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("displays success message, view button, and disables fields after successful creation", () => {
    mocks.actionState.current = {
      status: "success",
      messageFa: documentsCopy.create.success,
      documentName: "DOC-0042",
      documentHref: "/documents/DOC-0042",
    };

    render(<DocumentCreateForm enabled />);

    expect(screen.getByText(documentsCopy.create.success)).toBeVisible();
    expect(screen.getByRole("link", { name: documentsCopy.create.viewCreated })).toHaveAttribute(
      "href",
      "/documents/DOC-0042",
    );
    expect(screen.getByLabelText(documentsCopy.metadataEdit.title)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.table.category)).toBeDisabled();
    expect(screen.queryByRole("button", { name: documentsCopy.create.submit })).not.toBeInTheDocument();
  });

  it("displays title validation on the field and focuses it after failed creation", async () => {
    mocks.actionState.current = {
      status: "error",
      messageFa: "عنوان مستند الزامی است.",
    };

    render(<DocumentCreateForm enabled />);

    expect(screen.getByText("عنوان مستند الزامی است.")).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.title)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.metadataEdit.title)).toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(screen.getByLabelText(documentsCopy.metadataEdit.title)).toHaveFocus());
    expect(screen.getByRole("button", { name: documentsCopy.create.submit })).toBeEnabled();
    expect(screen.queryByRole("link", { name: documentsCopy.create.viewCreated })).not.toBeInTheDocument();
  });

  it("renders helper text for tags and metadata limits", () => {
    render(<DocumentCreateForm enabled />);

    expect(screen.getByText(documentsCopy.metadataEdit.tagsHelp)).toBeVisible();
    expect(screen.getByText(documentsCopy.metadataEdit.limitsHelp)).toBeVisible();
    expect(screen.getByText(documentsCopy.create.draftPolicy)).toBeVisible();
  });
});
