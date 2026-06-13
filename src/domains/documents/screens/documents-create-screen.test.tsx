import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { documentsCopy } from "@/domains/documents/copy";
import { DocumentsCreateScreen } from "@/domains/documents/screens/documents-create-screen";
import type { CurrentUser } from "@/lib/auth/model";

const mocks = vi.hoisted(() => ({
  redirect: vi.fn(() => {
    throw new Error("redirected");
  }),
  getCurrentUser: vi.fn(),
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

vi.mock("@/components/ui/badge", () => ({
  Badge: ({ children, tone }: { children: ReactNode; tone?: string }) => (
    <span data-testid="badge" data-tone={tone}>
      {children}
    </span>
  ),
}));

vi.mock("@/domains/documents/components/document-create-form", () => ({
  DocumentCreateForm: ({ enabled, disabledReasonFa }: { enabled: boolean; disabledReasonFa?: string }) => (
    <div data-testid="document-create-form" data-enabled={String(enabled)}>
      {disabledReasonFa ? <p data-testid="disabled-reason">{disabledReasonFa}</p> : null}
    </div>
  ),
}));

vi.mock("@/lib/auth/current-user", () => ({
  getCurrentUser: mocks.getCurrentUser,
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: mocks.getFrappeRuntimeConfig,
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

describe("DocumentsCreateScreen", () => {
  beforeEach(() => {
    cleanup();
    mocks.redirect.mockClear();
    mocks.getCurrentUser.mockReset();
    mocks.getFrappeRuntimeConfig.mockReset();
  });

  it("redirects to login when ERPNext is enabled and there is no session user", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);

    await expect(DocumentsCreateScreen()).rejects.toThrow("redirected");

    expect(mocks.redirect).toHaveBeenCalledWith("/login?next=%2Fdocuments%2Fnew");
  });

  it("shows the forbidden state when the user cannot read the documents module", async () => {
    mocks.getCurrentUser.mockResolvedValue({
      ...baseCurrentUser,
      modules: baseCurrentUser.modules.map((module) =>
        module.code === "DOC" ? { ...module, canRead: false } : module,
      ),
    });
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);

    const ui = await DocumentsCreateScreen();
    render(ui);

    expect(screen.getByTestId("app-shell")).toBeVisible();
    expect(screen.getByRole("heading", { name: documentsCopy.create.forbiddenTitle })).toBeVisible();
    expect(screen.getByText(documentsCopy.create.forbiddenDescription)).toBeVisible();
    expect(screen.queryByRole("link", { name: documentsCopy.detail.backToList })).not.toBeInTheDocument();
    expect(screen.queryByTestId("document-create-form")).not.toBeInTheDocument();
  });

  it("renders the create-enabled state with the expected chrome and passes enabled=true to the form", async () => {
    mocks.getCurrentUser.mockResolvedValue(baseCurrentUser);
    mocks.getFrappeRuntimeConfig.mockReturnValue(enabledFrappeConfig);

    const ui = await DocumentsCreateScreen();
    render(ui);

    expect(screen.getByTestId("app-shell")).toBeVisible();
    expect(screen.getByRole("link", { name: documentsCopy.detail.backToList })).toHaveAttribute("href", "/documents");
    expect(screen.getByRole("heading", { name: documentsCopy.create.title })).toBeVisible();
    expect(screen.getByText(documentsCopy.create.subtitle)).toBeVisible();
    expect(screen.getByTestId("badge")).toHaveAttribute("data-tone", "success");
    expect(screen.getByText(documentsCopy.source.erpnext)).toBeVisible();
    expect(screen.getByTestId("document-create-form")).toHaveAttribute("data-enabled", "true");
    expect(screen.queryByTestId("disabled-reason")).not.toBeInTheDocument();
  });

  it("renders the create-disabled state with the expected chrome and passes enabled=false to the form", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.getFrappeRuntimeConfig.mockReturnValue(disabledFrappeConfig);

    const ui = await DocumentsCreateScreen();
    render(ui);

    expect(screen.getByTestId("app-shell")).toBeVisible();
    expect(screen.getByRole("link", { name: documentsCopy.detail.backToList })).toHaveAttribute("href", "/documents");
    expect(screen.getByRole("heading", { name: documentsCopy.create.title })).toBeVisible();
    expect(screen.getByText(documentsCopy.create.subtitle)).toBeVisible();
    expect(screen.getByTestId("badge")).toHaveAttribute("data-tone", "warning");
    expect(screen.getByText(documentsCopy.source.fixture)).toBeVisible();
    expect(screen.getByTestId("document-create-form")).toHaveAttribute("data-enabled", "false");
    expect(screen.getByText(documentsCopy.create.disabled)).toBeVisible();
  });
});
