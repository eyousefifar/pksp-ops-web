import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentCoeditingPanel } from "@/domains/documents/components/document-coediting-panel";
import type { DocumentCoEditing } from "@/domains/documents/model";

describe("DocumentCoeditingPanel", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders fixture mode with versioned-upload status", () => {
    render(<DocumentCoeditingPanel coEditing={buildCoEditing({ status: "versioned_upload" })} source="fixture" />);

    expect(screen.getByRole("group", { name: documentsCopy.coEditing.title })).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.versionedUploadLabel)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.versionedUpload)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.fixtureDisabled)).toBeVisible();
    expect(screen.queryByRole("link", { name: documentsCopy.coEditing.launchA11y })).not.toBeInTheDocument();
  });

  it("renders ERPNext mode with versioned-upload status", () => {
    render(<DocumentCoeditingPanel coEditing={buildCoEditing({ status: "versioned_upload" })} source="erpnext" />);

    expect(screen.getByText(documentsCopy.coEditing.versionedUploadLabel)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.versionedUpload)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.fallbackExplanation)).toBeVisible();
  });

  it("renders not-configured status", () => {
    render(<DocumentCoeditingPanel coEditing={buildCoEditing({ status: "not_configured" })} source="erpnext" />);

    expect(screen.getByText(documentsCopy.coEditing.notConfiguredLabel)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.notConfigured)).toBeVisible();
    expect(screen.queryByRole("link", { name: documentsCopy.coEditing.launchA11y })).not.toBeInTheDocument();
  });

  it("renders available status with a launch link", () => {
    render(
      <DocumentCoeditingPanel
        coEditing={buildCoEditing({ status: "available", launchHref: "https://erp.example.com/co-edit" })}
        source="erpnext"
      />,
    );

    expect(screen.getByText(documentsCopy.coEditing.availableLabel)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.available)).toBeVisible();
    expect(screen.getByRole("link", { name: documentsCopy.coEditing.launchA11y })).toHaveAttribute(
      "href",
      "https://erp.example.com/co-edit",
    );
  });

  it("renders active-session status with editor details and a launch link", () => {
    render(
      <DocumentCoeditingPanel
        coEditing={buildCoEditing({
          status: "active_session",
          launchHref: "https://erp.example.com/co-edit",
          sessionId: "SESSION-1",
          provider: "OnlyOffice",
          activeEditors: [{ name: "کاربر نمونه", joinedAt: "2026-06-05T10:00:00+03:30" }],
          message: "نشست فعال است.",
        })}
        source="erpnext"
      />,
    );

    expect(screen.getByText(documentsCopy.coEditing.activeSessionLabel)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.activeSession)).toBeVisible();
    expect(screen.getByText("OnlyOffice")).toBeVisible();
    expect(screen.getByText("SESSION-1")).toBeVisible();
    expect(screen.getByText("کاربر نمونه")).toBeVisible();
    expect(screen.getByText("نشست فعال است.")).toBeVisible();
    expect(screen.getByRole("link", { name: documentsCopy.coEditing.launchA11y })).toBeVisible();
  });

  it("renders locked status with lock details", () => {
    render(
      <DocumentCoeditingPanel
        coEditing={buildCoEditing({
          status: "locked",
          lockedBy: "کاربر دیگر",
          lockedAt: "2026-06-05T10:00:00+03:30",
        })}
        source="erpnext"
      />,
    );

    expect(screen.getByText(documentsCopy.coEditing.lockedLabel)).toBeVisible();
    expect(screen.getByText("کاربر دیگر")).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.locked)).toBeVisible();
    expect(screen.queryByRole("link", { name: documentsCopy.coEditing.launchA11y })).not.toBeInTheDocument();
  });

  it("renders unsupported-file status", () => {
    render(<DocumentCoeditingPanel coEditing={buildCoEditing({ status: "unsupported_file" })} source="erpnext" />);

    expect(screen.getByText(documentsCopy.coEditing.unsupportedFileLabel)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.unsupportedFile)).toBeVisible();
  });

  it("hides the launch link in fixture mode even when a link is present", () => {
    render(
      <DocumentCoeditingPanel
        coEditing={buildCoEditing({ status: "available", launchHref: "https://erp.example.com/co-edit" })}
        source="fixture"
      />,
    );

    expect(screen.queryByRole("link", { name: documentsCopy.coEditing.launchA11y })).not.toBeInTheDocument();
  });

  it("hides the launch link when status does not support launching", () => {
    render(
      <DocumentCoeditingPanel
        coEditing={buildCoEditing({ status: "locked", launchHref: "https://erp.example.com/co-edit" })}
        source="erpnext"
      />,
    );

    expect(screen.queryByRole("link", { name: documentsCopy.coEditing.launchA11y })).not.toBeInTheDocument();
  });

  it("renders empty-state placeholders for provider, session, and editors", () => {
    render(<DocumentCoeditingPanel coEditing={buildCoEditing({ status: "not_configured" })} source="erpnext" />);

    expect(screen.getByText(documentsCopy.coEditing.noProvider)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.noSession)).toBeVisible();
    expect(screen.getByText(documentsCopy.coEditing.noActiveEditors)).toBeVisible();
  });
});

function buildCoEditing(overrides: Partial<DocumentCoEditing> = {}): DocumentCoEditing {
  return {
    status: "versioned_upload",
    provider: null,
    sessionId: null,
    activeEditors: [],
    lockedBy: null,
    lockedAt: null,
    launchHref: null,
    message: null,
    ...overrides,
  };
}
