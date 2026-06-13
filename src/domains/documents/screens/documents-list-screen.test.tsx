import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentsListScreen } from "@/domains/documents/screens/documents-list-screen";
import type { DocumentsList } from "@/domains/documents/model";
import type { CurrentUser } from "@/lib/auth/model";

const mocks = vi.hoisted(() => ({
  redirect: vi.fn(() => {
    throw new Error("redirected");
  }),
  getCurrentUser: vi.fn(),
  getDocumentsList: vi.fn(),
  getFrappeRuntimeConfig: vi.fn(),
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

vi.mock("@/domains/documents/components/document-batch-upload-form", () => ({
  DocumentBatchUploadForm: ({ enabled }: { enabled: boolean }) => (
    <div data-testid="batch-upload-form" data-enabled={String(enabled)} />
  ),
}));

vi.mock("@/domains/documents/components/document-classification-management", () => ({
  DocumentClassificationManagement: ({ enabled, disabledReasonFa }: { enabled: boolean; disabledReasonFa?: string }) => (
    <div data-testid="classification-management" data-enabled={String(enabled)} data-disabled-reason={disabledReasonFa ?? ""} />
  ),
}));

vi.mock("@/domains/documents/components/document-custom-view-management", () => ({
  DocumentCustomViewManagement: ({ enabled, disabledReasonFa }: { enabled: boolean; disabledReasonFa?: string }) => (
    <div data-testid="custom-view-management" data-enabled={String(enabled)} data-disabled-reason={disabledReasonFa ?? ""} />
  ),
}));

vi.mock("@/domains/documents/components/document-folder-management", () => ({
  DocumentFolderManagement: ({ enabled, disabledReasonFa }: { enabled: boolean; disabledReasonFa?: string }) => (
    <div data-testid="folder-management" data-enabled={String(enabled)} data-disabled-reason={disabledReasonFa ?? ""} />
  ),
}));

vi.mock("@/domains/documents/components/document-form-template-management", () => ({
  DocumentFormTemplateManagement: ({ enabled, disabledReasonFa }: { enabled: boolean; disabledReasonFa?: string }) => (
    <div data-testid="form-template-management" data-enabled={String(enabled)} data-disabled-reason={disabledReasonFa ?? ""} />
  ),
}));

vi.mock("@/domains/documents/components/documents-selectable-list", () => ({
  DocumentsSelectableList: ({
    documents,
  }: {
    documents: Array<{
      name: string;
      title: string;
    }>;
  }) => (
    <div data-testid="documents-selectable-list">
      {documents.map((document) => (
        <span key={document.name}>{document.title}</span>
      ))}
    </div>
  ),
}));

vi.mock("@/lib/auth/current-user", () => ({
  getCurrentUser: mocks.getCurrentUser,
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: mocks.getFrappeRuntimeConfig,
}));

vi.mock("@/domains/documents/usecases/get-documents-list", () => ({
  getDocumentsList: mocks.getDocumentsList,
}));

const enabledFrappeConfig = {
  status: "enabled",
  apiVersion: "v1",
  baseUrl: "https://erp.example.com",
  auth: {
    type: "none",
  },
} as const;

const disabledFrappeConfig = {
  status: "disabled",
  reason: "missing_base_url",
} as const;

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

const baseList: DocumentsList = {
  source: "fixture",
  generatedAt: "2026-06-05T12:00:00+03:30",
  filters: {},
  canManageFolders: false,
  canManageCustomViews: false,
  canManageClassifications: false,
  canManageFormTemplates: false,
  canBatchUpload: false,
  customViews: [],
  formTemplates: [],
  folders: [],
  tags: [],
  classifications: [],
  documents: [],
};

const populatedList: DocumentsList = {
  source: "erpnext",
  generatedAt: "2026-06-05T12:00:00+03:30",
  filters: {
    view: "committee-review",
    query: "پمپ",
    tag: "فوری",
    classification: "سند اجرایی",
    folder: "/Contracts",
    sortBy: "updatedAt",
    sortDir: "desc",
    retentionFrom: "2031-06-02",
    retentionTo: "2031-12-31",
  },
  canManageFolders: false,
  canManageCustomViews: false,
  canManageClassifications: false,
  canManageFormTemplates: false,
  canBatchUpload: true,
  customViews: [
    {
      id: "committee-review",
      label: "بازبینی کمیته",
      description: "نمای مشترک برای مستندات در انتظار تصمیم کمیته",
      filters: { view: "committee-review" },
      documentCount: 3,
      isDefault: true,
      isShared: true,
    },
  ],
  formTemplates: [
    {
      id: "contract-cover",
      label: "قالب جلد قرارداد",
      description: "قالب آماده برای ثبت قراردادهای خرید",
      category: "contract",
      version: "v1.0",
      status: "active",
      sections: [],
      updatedAt: "2026-06-05T12:00:00+03:30",
      documentCount: 1,
    },
  ],
  folders: [
    {
      path: "/Contracts",
      label: "Contracts",
      documentCount: 2,
    },
  ],
  tags: [
    {
      label: "فوری",
      documentCount: 4,
    },
  ],
  classifications: [
    {
      id: "cls-1",
      label: "سند اجرایی",
      scheme: "subject",
      documentCount: 5,
    },
  ],
  documents: [
    {
      name: "DOC-1000",
      title: "سند نمونه",
      category: "contract",
      owner: "کاربر نمونه",
      department: "واحد قراردادها",
      project: null,
      folder: "/Contracts",
      classification: "سند اجرایی",
      tags: ["فوری"],
      finalStatus: "final",
      archiveState: "active",
      version: "v1.2",
      fileType: "PDF",
      fileSizeLabel: "1.2 MB",
      updatedAt: "2026-06-05T12:00:00+03:30",
      retentionAt: "2031-06-02",
      href: "/documents/DOC-1000",
      capabilities: {
        canDownload: true,
        canExport: true,
        canChangeArchiveState: true,
        canUpdateTags: true,
      },
    },
  ],
};

describe("DocumentsListScreen", () => {
  beforeEach(() => {
    cleanup();
    mocks.redirect.mockClear();
    mocks.getCurrentUser.mockReset();
    mocks.getDocumentsList.mockReset();
    mocks.getFrappeRuntimeConfig.mockReset();
  });

  it("redirects to login when ERPNext is enabled and there is no session user", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);

    await expect(DocumentsListScreen({})).rejects.toThrow("redirected");

    expect(mocks.redirect).toHaveBeenCalledWith("/login?next=%2Fdocuments");
    expect(mocks.getDocumentsList).not.toHaveBeenCalled();
  });

  it("shows the forbidden state when the user cannot read the documents module", async () => {
    mocks.getCurrentUser.mockResolvedValue({
      ...baseCurrentUser,
      modules: baseCurrentUser.modules.map((module) => (module.code === "DOC" ? { ...module, canRead: false } : module)),
    });
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.getDocumentsList.mockResolvedValue(baseList);

    const ui = await DocumentsListScreen({});
    render(ui);

    expect(screen.getByTestId("app-shell")).toBeVisible();
    expect(screen.getByRole("heading", { name: "شما به کتابخانه مستندات دسترسی ندارید." })).toBeVisible();
    expect(screen.getByText("اگر این بخش برای نقش شما لازم است، درخواست دسترسی را از مدیر سامانه پیگیری کنید.")).toBeVisible();
    expect(screen.queryByRole("form", { name: "فیلترهای مستندات" })).not.toBeInTheDocument();
    expect(mocks.getDocumentsList).not.toHaveBeenCalled();
  });

  it("renders the empty fixture state with the filter bar and disabled exports", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.getFrappeRuntimeConfig.mockReturnValue(disabledFrappeConfig);
    mocks.getDocumentsList.mockResolvedValue(baseList);

    const ui = await DocumentsListScreen({});
    render(ui);

    expect(screen.getByRole("form", { name: "فیلترهای مستندات" })).toBeVisible();
    expect(screen.getByLabelText(documentsCopy.filters.query)).toHaveValue("");
    expect(screen.getByText(documentsCopy.empty.title)).toBeVisible();
    expect(screen.getByText(documentsCopy.empty.description)).toBeVisible();
    expect(screen.getByRole("button", { name: documentsCopy.export.action })).toBeDisabled();
    expect(screen.getByRole("button", { name: documentsCopy.export.packageAction })).toBeDisabled();
    expect(screen.queryByTestId("documents-selectable-list")).not.toBeInTheDocument();
    expect(screen.getByTestId("batch-upload-form")).toHaveAttribute("data-enabled", "false");
  });

  it("renders the populated ERPNext list with the expected link surface", async () => {
    mocks.getCurrentUser.mockResolvedValue(baseCurrentUser);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.getDocumentsList.mockResolvedValue(populatedList);

    const ui = await DocumentsListScreen({ filters: { query: "پمپ" } });
    render(ui);

    expect(mocks.getDocumentsList).toHaveBeenCalledWith({ query: "پمپ" });
    expect(screen.getByRole("form", { name: "فیلترهای مستندات" })).toBeVisible();
    expect(screen.getByTestId("documents-selectable-list")).toHaveTextContent("سند نمونه");
    expect(screen.getByTestId("batch-upload-form")).toHaveAttribute("data-enabled", "true");
    expect(screen.getByTestId("custom-view-management")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("custom-view-management")).toHaveAttribute("data-disabled-reason", documentsCopy.views.backendUnavailable);
    expect(screen.getByTestId("classification-management")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("classification-management")).toHaveAttribute("data-disabled-reason", documentsCopy.classifications.backendUnavailable);
    expect(screen.getByTestId("folder-management")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("folder-management")).toHaveAttribute("data-disabled-reason", documentsCopy.library.backendUnavailable);
    expect(screen.getByTestId("form-template-management")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByTestId("form-template-management")).toHaveAttribute("data-disabled-reason", documentsCopy.formTemplates.backendUnavailable);

    expect(screen.getByRole("link", { name: /بازبینی کمیته/ })).toHaveAttribute("href", "/documents?view=committee-review");
    expect(screen.getByRole("link", { name: /فوری/ })).toHaveAttribute(
      "href",
      "/documents?view=committee-review&query=%D9%BE%D9%85%D9%BE&classification=%D8%B3%D9%86%D8%AF+%D8%A7%D8%AC%D8%B1%D8%A7%DB%8C%DB%8C&folder=%2FContracts&sortBy=updatedAt&sortDir=desc&retentionFrom=2031-06-02&retentionTo=2031-12-31&tag=%D9%81%D9%88%D8%B1%DB%8C",
    );
    expect(screen.getByRole("link", { name: /سند اجرایی/ })).toHaveAttribute(
      "href",
      "/documents?view=committee-review&query=%D9%BE%D9%85%D9%BE&tag=%D9%81%D9%88%D8%B1%DB%8C&folder=%2FContracts&sortBy=updatedAt&sortDir=desc&retentionFrom=2031-06-02&retentionTo=2031-12-31&classification=%D8%B3%D9%86%D8%AF+%D8%A7%D8%AC%D8%B1%D8%A7%DB%8C%DB%8C",
    );
    expect(screen.getByRole("link", { name: /\/Contracts/ })).toHaveAttribute(
      "href",
      "/documents?view=committee-review&query=%D9%BE%D9%85%D9%BE&tag=%D9%81%D9%88%D8%B1%DB%8C&classification=%D8%B3%D9%86%D8%AF+%D8%A7%D8%AC%D8%B1%D8%A7%DB%8C%DB%8C&sortBy=updatedAt&sortDir=desc&retentionFrom=2031-06-02&retentionTo=2031-12-31&folder=%2FContracts",
    );
    expect(screen.getByRole("link", { name: documentsCopy.export.action })).toHaveAttribute(
      "href",
      "/api/documents/export?view=committee-review&query=%D9%BE%D9%85%D9%BE&tag=%D9%81%D9%88%D8%B1%DB%8C&classification=%D8%B3%D9%86%D8%AF+%D8%A7%D8%AC%D8%B1%D8%A7%DB%8C%DB%8C&folder=%2FContracts&sortBy=updatedAt&sortDir=desc&retentionFrom=2031-06-02&retentionTo=2031-12-31",
    );
    expect(screen.getByRole("link", { name: documentsCopy.export.action })).toHaveAttribute(
      "download",
      "documents-export.csv",
    );
    expect(screen.getByRole("link", { name: documentsCopy.export.packageAction })).toHaveAttribute(
      "href",
      "/api/documents/export?view=committee-review&query=%D9%BE%D9%85%D9%BE&tag=%D9%81%D9%88%D8%B1%DB%8C&classification=%D8%B3%D9%86%D8%AF+%D8%A7%D8%AC%D8%B1%D8%A7%DB%8C%DB%8C&folder=%2FContracts&sortBy=updatedAt&sortDir=desc&retentionFrom=2031-06-02&retentionTo=2031-12-31&format=package",
    );
    expect(screen.getByRole("link", { name: documentsCopy.export.packageAction })).toHaveAttribute(
      "download",
      "documents-package.zip",
    );
  });

  it("enables deferred management panels only when ERPNext management capabilities are live", async () => {
    mocks.getCurrentUser.mockResolvedValue(baseCurrentUser);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.getDocumentsList.mockResolvedValue({
      ...populatedList,
      canManageFolders: true,
      canManageCustomViews: true,
      canManageClassifications: true,
      canManageFormTemplates: true,
    });

    const ui = await DocumentsListScreen({ filters: { query: "پمپ" } });
    render(ui);

    expect(screen.getByTestId("custom-view-management")).toHaveAttribute("data-enabled", "true");
    expect(screen.getByTestId("classification-management")).toHaveAttribute("data-enabled", "true");
    expect(screen.getByTestId("folder-management")).toHaveAttribute("data-enabled", "true");
    expect(screen.getByTestId("form-template-management")).toHaveAttribute("data-enabled", "true");
  });

  it("renders filter form defaults, hidden sort fields, persian dates, and all-clear links with aria-current", async () => {
    mocks.getCurrentUser.mockResolvedValue(baseCurrentUser);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.getDocumentsList.mockResolvedValue(populatedList);

    const ui = await DocumentsListScreen({ filters: { query: "پمپ" } });
    render(ui);

    // Hidden inputs preserve view/sort state
    expect(screen.getByDisplayValue("committee-review")).toHaveAttribute("name", "view");
    expect(screen.getByDisplayValue("updatedAt")).toHaveAttribute("name", "sortBy");
    expect(screen.getByDisplayValue("desc")).toHaveAttribute("name", "sortDir");

    // Visible filter inputs have correct default values
    expect(screen.getByLabelText(documentsCopy.filters.query)).toHaveValue("پمپ");
    expect(screen.getByLabelText(documentsCopy.filters.owner)).toHaveValue("");
    expect(screen.getByLabelText(documentsCopy.filters.folder)).toHaveValue("/Contracts");
    expect(screen.getByLabelText(documentsCopy.filters.tag)).toHaveValue("فوری");
    expect(screen.getByLabelText(documentsCopy.filters.classification)).toHaveValue("سند اجرایی");

    // Retention dates are converted to Persian digits
    expect(screen.getByLabelText(documentsCopy.filters.retentionFrom)).toHaveValue("۲۰۳۱-۰۶-۰۲");
    expect(screen.getByLabelText(documentsCopy.filters.retentionTo)).toHaveValue("۲۰۳۱-۱۲-۳۱");

    // Category and archive state selects default to "all" (empty value)
    expect(screen.getByLabelText(documentsCopy.filters.category)).toHaveValue("");
    expect(screen.getByLabelText(documentsCopy.filters.archiveState)).toHaveValue("");

    // Active filter links carry aria-current="page"
    expect(screen.getByRole("link", { name: /بازبینی کمیته/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /\/Contracts/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /فوری/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /سند اجرایی/ })).toHaveAttribute("aria-current", "page");

    // "All" links clear their respective filter and do NOT have aria-current
    const allViewsLink = screen.getByRole("link", { name: documentsCopy.views.all });
    expect(allViewsLink).toHaveAttribute("href", "/documents");
    expect(allViewsLink).not.toHaveAttribute("aria-current");

    const allFoldersLink = screen.getByRole("link", { name: new RegExp(documentsCopy.library.all) });
    expect(allFoldersLink).toHaveAttribute(
      "href",
      "/documents?view=committee-review&query=%D9%BE%D9%85%D9%BE&tag=%D9%81%D9%88%D8%B1%DB%8C&classification=%D8%B3%D9%86%D8%AF+%D8%A7%D8%AC%D8%B1%D8%A7%DB%8C%DB%8C&sortBy=updatedAt&sortDir=desc&retentionFrom=2031-06-02&retentionTo=2031-12-31",
    );
    expect(allFoldersLink).not.toHaveAttribute("aria-current");

    const allTagsLink = screen.getByRole("link", { name: new RegExp(documentsCopy.tags.all) });
    expect(allTagsLink).toHaveAttribute(
      "href",
      "/documents?view=committee-review&query=%D9%BE%D9%85%D9%BE&classification=%D8%B3%D9%86%D8%AF+%D8%A7%D8%AC%D8%B1%D8%A7%DB%8C%DB%8C&folder=%2FContracts&sortBy=updatedAt&sortDir=desc&retentionFrom=2031-06-02&retentionTo=2031-12-31",
    );
    expect(allTagsLink).not.toHaveAttribute("aria-current");

    const allClassificationsLink = screen.getByRole("link", { name: new RegExp(documentsCopy.classifications.all) });
    expect(allClassificationsLink).toHaveAttribute(
      "href",
      "/documents?view=committee-review&query=%D9%BE%D9%85%D9%BE&tag=%D9%81%D9%88%D8%B1%DB%8C&folder=%2FContracts&sortBy=updatedAt&sortDir=desc&retentionFrom=2031-06-02&retentionTo=2031-12-31",
    );
    expect(allClassificationsLink).not.toHaveAttribute("aria-current");
  });

  it("renders the create document link and bare export hrefs when no filters are active", async () => {
    mocks.getCurrentUser.mockResolvedValue(baseCurrentUser);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);
    mocks.getDocumentsList.mockResolvedValue({
      ...populatedList,
      filters: {},
      documents: [],
    });

    const ui = await DocumentsListScreen({});
    render(ui);

    expect(screen.getByRole("link", { name: documentsCopy.create.action })).toHaveAttribute("href", "/documents/new");
    expect(screen.getByRole("link", { name: documentsCopy.export.action })).toHaveAttribute("href", "/api/documents/export");
    expect(screen.getByRole("link", { name: documentsCopy.export.action })).toHaveAttribute(
      "download",
      "documents-export.csv",
    );
    expect(screen.getByRole("link", { name: documentsCopy.export.packageAction })).toHaveAttribute(
      "href",
      "/api/documents/export?format=package",
    );
    expect(screen.getByRole("link", { name: documentsCopy.export.packageAction })).toHaveAttribute(
      "download",
      "documents-package.zip",
    );
  });
});
