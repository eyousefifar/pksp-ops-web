import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { buildModuleAccess } from "@/domains/platform/permissions";
import { ModulePlaceholderScreen } from "./module-placeholder-screen";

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

describe("ModulePlaceholderScreen", () => {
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

  it("marks the signed-in Reports placeholder as MVP-2 instead of live ERPNext", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue({
      email: "pksp.e2e@example.com",
      fullNameFa: "کاربر تست",
      roles: ["System Manager"],
      modules: buildModuleAccess(["System Manager"]),
      source: "erpnext",
    });

    const ui = await ModulePlaceholderScreen({ code: "REPORT" });

    render(ui);

    expect(screen.getByRole("heading", { name: "گزارش‌ها" })).toBeInTheDocument();
    expect(screen.getByText("MVP-2")).toBeInTheDocument();
    expect(screen.queryByText("ERPNext")).not.toBeInTheDocument();
    expect(screen.getByText("گزارش‌ها هنوز در مرحله برنامه‌ریزی MVP-2 هستند.")).toBeInTheDocument();
    expect(screen.getByText(/فعلا داشبورد، فیلتر یا خروجی عملیاتی ندارد/)).toBeInTheDocument();
  });
});
