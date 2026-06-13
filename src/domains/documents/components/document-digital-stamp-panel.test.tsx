import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentDigitalStampPanel } from "@/domains/documents/components/document-digital-stamp-panel";
import type { DocumentDigitalStamp, DocumentAppliedDigitalStamp } from "@/domains/documents/model";
import type { DocumentDigitalStampActionState } from "@/domains/documents/usecases/manage-document-digital-stamp-action";

const mocks = vi.hoisted(() => ({
  applyAction: vi.fn(),
  reverseAction: vi.fn(),
  applyState: {
    current: { status: "idle" } as DocumentDigitalStampActionState,
  },
  reverseState: {
    current: { status: "idle" } as DocumentDigitalStampActionState,
  },
  formStatus: {
    pending: false,
  },
  actionCallIndex: 0,
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");

  return {
    ...actual,
    useActionState: vi.fn(() => {
      const result =
        mocks.actionCallIndex === 0
          ? [mocks.applyState.current, mocks.applyAction]
          : [mocks.reverseState.current, mocks.reverseAction];
      mocks.actionCallIndex += 1;
      return result as [DocumentDigitalStampActionState, typeof mocks.applyAction];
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

describe("DocumentDigitalStampPanel", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    mocks.applyAction.mockReset();
    mocks.reverseAction.mockReset();
    mocks.applyState.current = { status: "idle" };
    mocks.reverseState.current = { status: "idle" };
    mocks.formStatus.pending = false;
    mocks.actionCallIndex = 0;
  });

  it("renders the available stamp list", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[stampA, stampB]}
        appliedStamp={null}
        applyEnabled
        reverseEnabled={false}
      />,
    );

    expect(screen.getByText(documentsCopy.digitalStamp.available)).toBeVisible();
    expect(screen.getByText(stampA.description!)).toBeVisible();
    expect(screen.getByText(documentsCopy.archiveState[stampA.archiveState])).toBeVisible();
    expect(screen.getByText(documentsCopy.digitalStamp.retentionOptional)).toBeVisible();

    const select = screen.getByLabelText(documentsCopy.digitalStamp.stamp) as HTMLSelectElement;
    const optionLabels = Array.from(select.options).map((o) => o.text);
    expect(optionLabels).toContain(stampA.label);
    expect(optionLabels).toContain(stampB.label);
  });

  it("renders the no-stamps message when the stamp list is empty", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={null}
        applyEnabled
        reverseEnabled={false}
      />,
    );

    expect(screen.getByText(documentsCopy.digitalStamp.noStamps)).toBeVisible();
  });

  it("renders the active stamp details", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={appliedStamp}
        applyEnabled
        reverseEnabled
      />,
    );

    expect(screen.getByText(appliedStamp.label)).toBeVisible();
    expect(screen.getByText(documentsCopy.archiveState[appliedStamp.archiveState])).toBeVisible();
    expect(screen.getByText(appliedStamp.appliedBy)).toBeVisible();
    expect(screen.getByText(appliedStamp.reason)).toBeVisible();
    expect(screen.getAllByText(documentsCopy.digitalStamp.reversible).length).toBeGreaterThanOrEqual(1);
  });

  it("renders the no-active-stamp message when there is no applied stamp", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={null}
        applyEnabled
        reverseEnabled={false}
      />,
    );

    expect(screen.getByText(documentsCopy.digitalStamp.noActive)).toBeVisible();
  });

  it("renders the apply form with fields enabled when apply is enabled", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[stampA]}
        appliedStamp={null}
        applyEnabled
        reverseEnabled={false}
      />,
    );

    const applyForm = screen.getByRole("form", { name: documentsCopy.digitalStamp.applyTitle });
    expect(applyForm).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.digitalStamp.stamp)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.digitalStamp.retentionAt)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.digitalStamp.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.digitalStamp.applySubmit })).toBeEnabled();
  });

  it("disables the apply form and shows the disabled reason when apply is not enabled", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[stampA]}
        appliedStamp={null}
        applyEnabled={false}
        reverseEnabled={false}
        applyDisabledReasonFa={documentsCopy.digitalStamp.disabled}
      />,
    );

    expect(screen.getByLabelText(documentsCopy.digitalStamp.stamp)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.digitalStamp.retentionAt)).toBeDisabled();
    expect(screen.getByLabelText(documentsCopy.digitalStamp.reason)).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.digitalStamp.applySubmit })).toBeDisabled();
    expect(screen.getByText(documentsCopy.digitalStamp.disabled)).toBeVisible();
  });

  it("shows the apply pending state on the submit button", () => {
    mocks.formStatus.pending = true;

    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[stampA]}
        appliedStamp={null}
        applyEnabled
        reverseEnabled={false}
      />,
    );

    expect(screen.getByRole("button", { name: documentsCopy.digitalStamp.pending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("announces the apply success state", () => {
    mocks.applyState.current = {
      status: "success",
      messageFa: documentsCopy.digitalStamp.applySuccess,
    };

    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[stampA]}
        appliedStamp={null}
        applyEnabled
        reverseEnabled={false}
      />,
    );

    expect(screen.getByText(documentsCopy.digitalStamp.applySuccess)).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button", { name: documentsCopy.digitalStamp.applySubmit })).toBeEnabled();
  });

  it("announces the apply error state and keeps fields enabled", () => {
    mocks.applyState.current = {
      status: "error",
      messageFa: "دلیل ثبت مهر الزامی است.",
    };

    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[stampA]}
        appliedStamp={null}
        applyEnabled
        reverseEnabled={false}
      />,
    );

    expect(screen.getByText("دلیل ثبت مهر الزامی است.")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByLabelText(documentsCopy.digitalStamp.stamp)).toBeEnabled();
    expect(screen.getByLabelText(documentsCopy.digitalStamp.reason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.digitalStamp.applySubmit })).toBeEnabled();
  });

  it("renders the reverse form with fields enabled when reverse is enabled", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={appliedStamp}
        applyEnabled
        reverseEnabled
      />,
    );

    const reverseForm = screen.getByRole("form", { name: documentsCopy.digitalStamp.reverseTitle });
    expect(reverseForm).toBeVisible();
    expect(within(reverseForm).getByLabelText(documentsCopy.digitalStamp.reverseReason)).toBeEnabled();
    expect(within(reverseForm).getByRole("button", { name: documentsCopy.digitalStamp.reverseSubmit })).toBeEnabled();
  });

  it("disables the reverse form and shows the disabled reason when reverse is not enabled", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={appliedStamp}
        applyEnabled
        reverseEnabled={false}
        reverseDisabledReasonFa={documentsCopy.digitalStamp.reverseDisabled}
      />,
    );

    const reverseForm = screen.getByRole("form", { name: documentsCopy.digitalStamp.reverseTitle });
    expect(within(reverseForm).getByLabelText(documentsCopy.digitalStamp.reverseReason)).toBeDisabled();
    expect(within(reverseForm).getByRole("button", { name: documentsCopy.digitalStamp.reverseSubmit })).toBeDisabled();
    expect(within(reverseForm).getByText(documentsCopy.digitalStamp.reverseDisabled)).toBeVisible();
  });

  it("shows the reverse pending state on the submit button", () => {
    mocks.formStatus.pending = true;

    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={appliedStamp}
        applyEnabled
        reverseEnabled
      />,
    );

    expect(screen.getByRole("button", { name: documentsCopy.digitalStamp.reversePending })).toBeDisabled();

    mocks.formStatus.pending = false;
  });

  it("announces the reverse success state", () => {
    mocks.reverseState.current = {
      status: "success",
      messageFa: documentsCopy.digitalStamp.reverseSuccess,
    };

    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={appliedStamp}
        applyEnabled
        reverseEnabled
      />,
    );

    expect(screen.getByText(documentsCopy.digitalStamp.reverseSuccess)).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button", { name: documentsCopy.digitalStamp.reverseSubmit })).toBeEnabled();
  });

  it("announces the reverse error state and keeps fields enabled", () => {
    mocks.reverseState.current = {
      status: "error",
      messageFa: "دلیل بازگشت مهر الزامی است.",
    };

    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={appliedStamp}
        applyEnabled
        reverseEnabled
      />,
    );

    expect(screen.getByText("دلیل بازگشت مهر الزامی است.")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByLabelText(documentsCopy.digitalStamp.reverseReason)).toBeEnabled();
    expect(screen.getByRole("button", { name: documentsCopy.digitalStamp.reverseSubmit })).toBeEnabled();
  });

  it("renders the hidden submission values the actions need", () => {
    render(
      <DocumentDigitalStampPanel
        documentName="DOC-0042"
        stamps={[]}
        appliedStamp={appliedStamp}
        applyEnabled
        reverseEnabled
      />,
    );

    const applyForm = screen.getByRole("form", { name: documentsCopy.digitalStamp.applyTitle });
    expect(within(applyForm).getByDisplayValue("DOC-0042")).toHaveAttribute("name", "documentName");
    expect(within(applyForm).getByDisplayValue("DOC-0042")).toHaveAttribute("type", "hidden");

    const reverseForm = screen.getByRole("form", { name: documentsCopy.digitalStamp.reverseTitle });
    expect(within(reverseForm).getByDisplayValue("DOC-0042")).toHaveAttribute("name", "documentName");
    expect(within(reverseForm).getByDisplayValue("DOC-0042")).toHaveAttribute("type", "hidden");
    expect(within(reverseForm).getByDisplayValue(appliedStamp.id)).toHaveAttribute("name", "stampId");
    expect(within(reverseForm).getByDisplayValue(appliedStamp.id)).toHaveAttribute("type", "hidden");
  });
});

const stampA: DocumentDigitalStamp = {
  id: "stamp-a",
  label: "مهر بایگانی",
  description: "انتقال به وضعیت بایگانی با مهر دیجیتال.",
  archiveState: "inactive",
  requiresRetentionDate: true,
};

const stampB: DocumentDigitalStamp = {
  id: "stamp-b",
  label: "مهر نیمه فعال",
  description: null,
  archiveState: "semi_active",
  requiresRetentionDate: false,
};

const appliedStamp: DocumentAppliedDigitalStamp = {
  id: "stamp-a",
  label: "مهر بایگانی",
  archiveState: "inactive",
  retentionAt: "2031-06-02T00:00:00",
  appliedBy: "مدیر سیستم",
  appliedAt: "2026-06-01T10:00:00+03:30",
  reason: "بایگانی سالانه",
  reversible: true,
};
