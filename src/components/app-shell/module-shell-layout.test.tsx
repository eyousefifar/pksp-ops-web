import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { ModuleShellLayout } from "./module-shell-layout";

vi.mock("@/lib/auth/current-user", () => ({
  getCurrentUser: vi.fn(),
}));

vi.mock("@/lib/env/server", () => ({
  getFrappeRuntimeConfig: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`redirect:${url}`);
  }),
}));

vi.mock("@/components/app-shell/app-shell", () => ({
  AppShell: ({
    activeHref,
    currentUser,
    moduleAccess,
    children,
  }: {
    activeHref: string;
    currentUser: { email: string } | null;
    moduleAccess?: Array<{ href: string }>;
    children: ReactNode;
  }) => (
    <section
      data-active-href={activeHref}
      data-current-user={currentUser?.email ?? ""}
      data-module-count={moduleAccess?.length ?? 0}
      data-testid="app-shell"
    >
      {children}
    </section>
  ),
}));

describe("ModuleShellLayout", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.mocked(getCurrentUser).mockReset();
    vi.mocked(getFrappeRuntimeConfig).mockReset();
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue({
      status: "enabled",
      apiVersion: "v1",
      baseUrl: "https://erp.example.com",
      auth: { type: "none" },
    });
  });

  it("wraps module route families with AppShell user/module context", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      email: "pksp.e2e@example.com",
      fullNameFa: "کاربر تست",
      roles: ["PKSP Task User"],
      modules: [{ code: "TASK", labelFa: "کارها", href: "/tasks", canRead: true }],
      source: "erpnext",
    });

    const ui = await ModuleShellLayout({
      activeHref: "/tasks",
      children: <div>Task content</div>,
    });

    render(ui);

    const shell = screen.getByTestId("app-shell");
    expect(shell).toHaveAttribute("data-active-href", "/tasks");
    expect(shell).toHaveAttribute("data-current-user", "pksp.e2e@example.com");
    expect(shell).toHaveAttribute("data-module-count", "1");
    expect(screen.getByText("Task content")).toBeInTheDocument();
  });

  it("keeps fixture module routes available when ERPNext is disabled", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);
    vi.mocked(getFrappeRuntimeConfig).mockReturnValue({
      status: "disabled",
      reason: "missing_base_url",
    });

    const ui = await ModuleShellLayout({
      activeHref: "/tasks",
      children: <div>Fixture task content</div>,
    });

    render(ui);

    const shell = screen.getByTestId("app-shell");
    expect(shell).toHaveAttribute("data-current-user", "");
    expect(shell).toHaveAttribute("data-module-count", "8");
    expect(screen.getByText("Fixture task content")).toBeInTheDocument();
  });

  it("redirects ERPNext-backed module routes when no app session exists", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    await expect(
      ModuleShellLayout({
        activeHref: "/tasks",
        children: <div>Task content</div>,
      }),
    ).rejects.toThrow("redirect:/login?next=%2Ftasks");
  });

  it("keeps signed-in module routes renderable when profile module data is incomplete", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      email: "pksp.e2e@example.com",
      fullNameFa: "کاربر تست",
      roles: ["PKSP Task User"],
      modules: [{ code: "TASK", labelFa: "کارها", href: "/tasks", canRead: true }],
      source: "erpnext",
    });

    const ui = await ModuleShellLayout({
      activeHref: "/crm/leads",
      children: <div>CRM content</div>,
    });

    render(ui);

    const shell = screen.getByTestId("app-shell");
    expect(shell).toHaveAttribute("data-active-href", "/crm/leads");
    expect(shell).toHaveAttribute("data-current-user", "pksp.e2e@example.com");
    expect(screen.getByText("CRM content")).toBeInTheDocument();
  });
});
