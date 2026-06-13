import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentsDetailScreen } from "@/domains/documents/screens/documents-detail-screen";
import type { CurrentUser } from "@/lib/auth/model";

const mocks = vi.hoisted(() => ({
  redirect: vi.fn(() => {
    throw new Error("redirected");
  }),
  getCurrentUser: vi.fn(),
  getFrappeRuntimeConfig: vi.fn(),
  getDocumentDetail: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("@/components/app-shell/app-shell", () => ({
  AppShell: ({ children }: { children: ReactNode }) => <div data-testid="app-shell">{children}</div>,
}));

vi.mock("@/components/ui/state", () => ({
  StateBlock: ({ title, description }: { title: string; description?: string }) => (
    <section role="status">
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
    </section>
  ),
}));

vi.mock("@/components/ui/date-display", () => ({
  DateDisplay: ({ value, withTime }: { value: string | null; withTime?: boolean }) => (
    <time dateTime={value ?? undefined} data-with-time={String(withTime)}>
      {value ?? "-"}
    </time>
  ),
}));

vi.mock("@/components/ui/timeline", () => ({
  Timeline: ({ items }: { items: Array<{ id: string; title: string }> }) => (
    <ul data-testid="timeline">
      {items.map((item) => (
        <li key={item.id}>{item.title}</li>
      ))}
    </ul>
  ),
}));

vi.mock("@/components/ui/table", () => ({
  Table: ({ children }: { children: ReactNode }) => <table data-testid="versions-table">{children}</table>,
  TableBody: ({ children }: { children: ReactNode }) => <tbody>{children}</tbody>,
  TableCell: ({ children }: { children: ReactNode }) => <td>{children}</td>,
  TableHead: ({ children }: { children: ReactNode }) => <th>{children}</th>,
  TableHeader: ({ children }: { children: ReactNode }) => <thead>{children}</thead>,
  TableRow: ({ children }: { children: ReactNode }) => <tr>{children}</tr>,
}));

vi.mock("@/components/ui/badge", () => ({
  Badge: ({ children, tone }: { children: ReactNode; tone?: string }) => (
    <span data-testid="badge" data-tone={tone}>
      {children}
    </span>
  ),
}));

vi.mock("@/domains/documents/components/document-archive-state-form", () => ({
  DocumentArchiveStateForm: ({ enabled }: { enabled: boolean }) => (
    <div data-testid="archive-state-form" data-enabled={String(enabled)} />
  ),
}));

vi.mock("@/domains/documents/components/document-coediting-panel", () => ({
  DocumentCoeditingPanel: ({ coEditing }: { coEditing: { status: string } }) => (
    <div data-testid="coediting-panel" data-status={coEditing.status} />
  ),
}));

vi.mock("@/domains/documents/components/document-comments-panel", () => ({
  DocumentCommentsPanel: ({ enabled, resolveEnabled }: { enabled: boolean; resolveEnabled: boolean }) => (
    <div data-testid="comments-panel" data-enabled={String(enabled)} data-resolve-enabled={String(resolveEnabled)} />
  ),
}));

vi.mock("@/domains/documents/components/document-digital-stamp-panel", () => ({
  DocumentDigitalStampPanel: ({
    applyEnabled,
    reverseEnabled,
    applyDisabledReasonFa,
    reverseDisabledReasonFa,
  }: {
    applyEnabled: boolean;
    reverseEnabled: boolean;
    applyDisabledReasonFa?: string;
    reverseDisabledReasonFa?: string;
  }) => (
    <div
      data-testid="digital-stamp-panel"
      data-apply-enabled={String(applyEnabled)}
      data-reverse-enabled={String(reverseEnabled)}
      data-apply-disabled-reason={applyDisabledReasonFa ?? ""}
      data-reverse-disabled-reason={reverseDisabledReasonFa ?? ""}
    />
  ),
}));

vi.mock("@/domains/documents/components/document-final-status-form", () => ({
  DocumentFinalStatusForm: ({ enabled }: { enabled: boolean }) => (
    <div data-testid="final-status-form" data-enabled={String(enabled)} />
  ),
}));

vi.mock("@/domains/documents/components/document-metadata-form", () => ({
  DocumentMetadataForm: ({ enabled }: { enabled: boolean }) => (
    <div data-testid="metadata-form" data-enabled={String(enabled)} />
  ),
}));

vi.mock("@/domains/documents/components/document-ocr-panel", () => ({
  DocumentOcrPanel: ({ enabled, disabledReasonFa }: { enabled: boolean; disabledReasonFa?: string }) => (
    <div data-testid="ocr-panel" data-enabled={String(enabled)} data-disabled-reason={disabledReasonFa ?? ""} />
  ),
}));

vi.mock("@/domains/documents/components/document-retention-disposal-form", () => ({
  DocumentRetentionDisposalForm: ({ enabled }: { enabled: boolean }) => (
    <div data-testid="retention-disposal-form" data-enabled={String(enabled)} />
  ),
}));

vi.mock("@/domains/documents/components/document-share-form", () => ({
  DocumentShareForm: ({ enabled, revokeEnabled }: { enabled: boolean; revokeEnabled: boolean }) => (
    <div data-testid="share-form" data-enabled={String(enabled)} data-revoke-enabled={String(revokeEnabled)} />
  ),
}));

vi.mock("@/domains/documents/components/document-upload-form", () => ({
  DocumentUploadForm: ({ enabled, isFirstVersion }: { enabled: boolean; isFirstVersion: boolean }) => (
    <div data-testid="upload-form" data-enabled={String(enabled)} data-first-version={String(isFirstVersion)} />
  ),
}));

vi.mock("@/domains/documents/components/document-version-restore-form", () => ({
  DocumentVersionRestoreForm: ({ enabled }: { enabled: boolean }) => (
    <div data-testid="version-restore-form" data-enabled={String(enabled)} />
  ),
}));

vi.mock("@/lib/auth/current-user", () => ({
  getCurrentUser: mocks.getCurrentUser,
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: mocks.getFrappeRuntimeConfig,
}));

vi.mock("@/domains/documents/usecases/get-document-detail", () => ({
  getDocumentDetail: mocks.getDocumentDetail,
}));

const enabledFrappeConfig = {
  status: "enabled" as const,
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: {
    type: "none" as const,
  },
};

const disabledFrappeConfig = {
  status: "disabled" as const,
  reason: "missing_base_url",
};

const baseCurrentUser: CurrentUser = {
  email: "user@example.com",
  fullNameFa: "کاربر نمونه",
  roles: [],
  modules: [
    { code: "DOC", labelFa: "مستندات", href: "/documents", canRead: true },
    { code: "TASK", labelFa: "کارها", href: "/tasks", canRead: true },
  ],
  source: "session",
};

const fixtureDetail = {
  source: "fixture" as const,
  generatedAt: "2026-06-02T12:20:00.000Z",
  document: {
    name: "DOC-0008",
    title: "صورتجلسه کمیته خرید",
    description: "صورتجلسه رسمی کمیته خرید با مصوبه‌های قابل پیگیری.",
    category: "meeting" as const,
    owner: "دبیرخانه",
    department: "واحد اداری",
    project: null,
    folder: "جلسات / خرید",
    classification: "داخلی",
    tags: ["جلسه", "خرید", "مصوبه"],
    finalStatus: "in_review" as const,
    archiveState: "active" as const,
    version: "v1.2",
    fileType: "PDF",
    fileSizeLabel: "۲.۴ MB",
    updatedAt: "2026-06-02T09:15:00+03:30",
    retentionAt: "2031-06-02T00:00:00+03:30",
    relatedRecord: "MEET-0004",
    impactNote: null,
    canUploadVersion: false,
    canDownload: true,
    canEditMetadata: false,
    canChangeArchiveState: false,
    canChangeFinalStatus: false,
    canRestoreVersion: false,
    canShareDocument: false,
    canRevokeDocumentShare: false,
    canCommentDocument: false,
    canResolveDocumentComment: false,
    canRequestOcr: false,
    canApplyDigitalStamp: false,
    canReverseDigitalStamp: false,
    canRequestRetentionDisposal: false,
    editableMetadataFields: [],
    versions: [
      {
        id: "DOC-0008-current",
        version: "v1.2",
        fileName: "DOC-0008.pdf",
        fileType: "PDF",
        fileSizeLabel: "۲.۴ MB",
        author: "دبیرخانه",
        uploadedAt: "2026-06-02T09:15:00+03:30",
        comment: "نسخه جاری مستند",
        isCurrent: true,
        scanStatus: "clean" as const,
        previewHref: "/api/documents/DOC-0008/preview?version=v1.2",
        downloadHref: "/api/documents/DOC-0008/download?version=v1.2",
      },
    ],
    activity: [
      {
        id: "DOC-0008-updated",
        title: "نسخه به‌روزرسانی شد",
        actor: "دبیرخانه",
        at: "2026-06-02T09:15:00+03:30",
        description: "نسخه v1.2 به عنوان نسخه جاری ثبت شد.",
      },
    ],
    workflowHistory: [],
    shares: [],
    comments: [],
    ocr: {
      status: "ready" as const,
      textExcerpt: "مصوبات کمیته خرید",
      language: "fa",
      confidence: 0.91,
      updatedAt: "2026-06-02T09:30:00+03:30",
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
  },
};

describe("DocumentsDetailScreen", () => {
  beforeEach(() => {
    cleanup();
    mocks.redirect.mockClear();
    mocks.getCurrentUser.mockReset();
    mocks.getFrappeRuntimeConfig.mockReset();
    mocks.getDocumentDetail.mockReset();
  });

  it("redirects to login when ERPNext is enabled and there is no session user", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);

    await expect(DocumentsDetailScreen({ name: "DOC-0008" })).rejects.toThrow("redirected");

    expect(mocks.redirect).toHaveBeenCalledWith("/login?next=%2Fdocuments%2FDOC-0008");
    expect(mocks.getDocumentDetail).not.toHaveBeenCalled();
  });

  it("shows the forbidden state when the user cannot read the documents module", async () => {
    mocks.getCurrentUser.mockResolvedValue({
      ...baseCurrentUser,
      modules: baseCurrentUser.modules.map((module) => (module.code === "DOC" ? { ...module, canRead: false } : module)),
    });
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.getDocumentDetail.mockResolvedValue(fixtureDetail);

    const ui = await DocumentsDetailScreen({ name: "DOC-0008" });
    render(ui);

    expect(screen.getByTestId("app-shell")).toBeVisible();
    expect(screen.getByRole("heading", { name: "شما به این مستند دسترسی ندارید." })).toBeVisible();
    expect(
      screen.getByText("اگر این مستند برای نقش شما لازم است، درخواست دسترسی را از مدیر سامانه پیگیری کنید."),
    ).toBeVisible();
    expect(screen.queryByRole("heading", { name: fixtureDetail.document.title })).not.toBeInTheDocument();
    expect(mocks.getDocumentDetail).not.toHaveBeenCalled();
  });

  it("renders the not-found state when the document does not exist", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.getFrappeRuntimeConfig.mockReturnValue(disabledFrappeConfig);
    mocks.getDocumentDetail.mockResolvedValue(null);

    const ui = await DocumentsDetailScreen({ name: "DOC-MISSING" });
    render(ui);

    expect(screen.getByTestId("app-shell")).toBeVisible();
    expect(screen.getByRole("link", { name: documentsCopy.detail.backToList })).toBeVisible();
    expect(screen.getByRole("heading", { name: documentsCopy.detail.notFoundTitle })).toBeVisible();
    expect(screen.getByText(documentsCopy.detail.notFoundDescription)).toBeVisible();
    expect(screen.queryByRole("heading", { name: /صورتجلسه/ })).not.toBeInTheDocument();
    expect(mocks.getDocumentDetail).toHaveBeenCalledWith("DOC-MISSING");
  });

  it("renders the populated fixture state with expected top-level content and disabled forms", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.getFrappeRuntimeConfig.mockReturnValue(disabledFrappeConfig);
    mocks.getDocumentDetail.mockResolvedValue(fixtureDetail);

    const ui = await DocumentsDetailScreen({ name: "DOC-0008" });
    render(ui);

    expect(screen.getByTestId("app-shell")).toBeVisible();
    expect(screen.getByRole("link", { name: documentsCopy.detail.backToList })).toHaveAttribute("href", "/documents");
    expect(screen.getByRole("heading", { name: fixtureDetail.document.title })).toBeVisible();
    expect(screen.getByText(fixtureDetail.document.name)).toBeVisible();
    expect(screen.getByText(documentsCopy.source.fixture)).toBeVisible();

    expect(screen.getByRole("heading", { name: documentsCopy.detail.metadata })).toBeVisible();
    expect(screen.getByRole("heading", { name: documentsCopy.detail.versions })).toBeVisible();
    expect(screen.getByRole("heading", { name: documentsCopy.detail.activity })).toBeVisible();

    expect(screen.getByTestId("metadata-form")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("upload-form")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("upload-form")).toHaveAttribute("data-first-version", "false");
    expect(screen.getByTestId("archive-state-form")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("final-status-form")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("version-restore-form")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("share-form")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("share-form")).toHaveAttribute("data-revoke-enabled", "false");
    expect(screen.getByTestId("comments-panel")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("comments-panel")).toHaveAttribute("data-resolve-enabled", "false");
    expect(screen.getByTestId("retention-disposal-form")).toHaveAttribute("data-enabled", "false");
    expect(screen.queryByTestId("ocr-panel")).not.toBeInTheDocument();
    expect(screen.queryByTestId("digital-stamp-panel")).not.toBeInTheDocument();
    expect(screen.queryByTestId("coediting-panel")).not.toBeInTheDocument();
  });

  it("renders unavailable OCR and digital stamp panels on live ERPNext details", async () => {
    mocks.getCurrentUser.mockResolvedValue(baseCurrentUser);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.getDocumentDetail.mockResolvedValue({
      ...fixtureDetail,
      source: "erpnext" as const,
      document: {
        ...fixtureDetail.document,
        ocr: {
          ...fixtureDetail.document.ocr,
          status: "disabled" as const,
          textExcerpt: null,
          confidence: null,
          updatedAt: null,
        },
        digitalStamps: [],
        appliedDigitalStamp: null,
      },
    });

    const ui = await DocumentsDetailScreen({ name: "DOC-0008" });
    render(ui);

    expect(screen.getByTestId("ocr-panel")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("ocr-panel")).toHaveAttribute("data-disabled-reason", documentsCopy.ocr.backendUnavailable);
    expect(screen.getByTestId("digital-stamp-panel")).toHaveAttribute("data-apply-enabled", "false");
    expect(screen.getByTestId("digital-stamp-panel")).toHaveAttribute("data-reverse-enabled", "false");
    expect(screen.getByTestId("digital-stamp-panel")).toHaveAttribute("data-apply-disabled-reason", documentsCopy.digitalStamp.backendUnavailable);
  });

  it("enables deferred detail panels when live ERPNext capabilities are present", async () => {
    mocks.getCurrentUser.mockResolvedValue(baseCurrentUser);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.getDocumentDetail.mockResolvedValue({
      ...fixtureDetail,
      source: "erpnext" as const,
      document: {
        ...fixtureDetail.document,
        canRequestOcr: true,
        canApplyDigitalStamp: true,
        canReverseDigitalStamp: true,
        appliedDigitalStamp: {
          id: "stamp-1",
          label: "مهر کنترل کیفیت",
          appliedBy: "کاربر نمونه",
          appliedAt: "2026-06-02T10:00:00+03:30",
          reversible: true,
        },
        coEditing: {
          ...fixtureDetail.document.coEditing,
          status: "available" as const,
          provider: "ERPNext Office",
          launchHref: "https://erp.example.com/co-edit/DOC-0008",
        },
      },
    });

    const ui = await DocumentsDetailScreen({ name: "DOC-0008" });
    render(ui);

    expect(screen.getByTestId("ocr-panel")).toHaveAttribute("data-enabled", "true");
    expect(screen.getByTestId("digital-stamp-panel")).toHaveAttribute("data-apply-enabled", "true");
    expect(screen.getByTestId("digital-stamp-panel")).toHaveAttribute("data-reverse-enabled", "true");
    expect(screen.getByTestId("coediting-panel")).toHaveAttribute("data-status", "available");
  });
});
