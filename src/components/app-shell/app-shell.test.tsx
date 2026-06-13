import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "./app-shell";

vi.mock("@/domains/auth/usecases/logout-action", () => ({
  logoutAction: vi.fn(),
}));

afterEach(() => {
  cleanup();
});

describe("AppShell", () => {
  it("renders unfinished global shell actions as disabled controls", () => {
    render(
      <AppShell>
        <div>محتوا</div>
      </AppShell>,
    );

    expect(screen.getByRole("button", { name: "جستجو" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "جستجو" })).toHaveAttribute("title", "جستجوی سراسری در این نسخه فعال نیست.");
    expect(screen.getByLabelText("اعلان‌ها")).toBeDisabled();
    expect(screen.getByLabelText("اعلان‌ها")).toHaveAttribute("title", "اعلان‌ها در این نسخه فعال نیست.");
    expect(screen.getByLabelText("تنظیمات")).toBeDisabled();
    expect(screen.getByLabelText("تنظیمات")).toHaveAttribute("title", "تنظیمات در این نسخه فعال نیست.");
  });

  it("exposes access-aware module navigation on mobile", () => {
    render(
      <AppShell
        activeHref="/documents"
        moduleAccess={[
          { labelFa: "مستندات", href: "/documents", canRead: true },
          { labelFa: "گزارش‌ها", href: "/reports", canRead: false },
        ]}
      >
        <div>محتوا</div>
      </AppShell>,
    );

    expect(screen.getByLabelText("منوی ماژول‌ها")).toBeInTheDocument();

    const mobileNav = screen.getByRole("navigation", { name: "ناوبری ماژول‌ها" });
    expect(within(mobileNav).getByRole("link", { name: "میز کار" })).toHaveAttribute("href", "/");
    expect(within(mobileNav).getByRole("link", { name: "مستندات" })).toHaveAttribute("href", "/documents");

    const blockedModule = within(mobileNav).getByText("گزارش‌ها");
    expect(blockedModule).toHaveAttribute("aria-disabled", "true");
    expect(blockedModule.closest("a")).toBeNull();
  });

  it("renders disabled desktop modules without actionable links", () => {
    render(
      <AppShell
        activeHref="/documents"
        moduleAccess={[
          { labelFa: "مستندات", href: "/documents", canRead: true },
          { labelFa: "گزارش‌ها", href: "/reports", canRead: false },
        ]}
      >
        <div>محتوا</div>
      </AppShell>,
    );

    const desktopNav = screen.getByRole("navigation", { name: "ناوبری اصلی" });
    expect(within(desktopNav).getByRole("link", { name: "مستندات" })).toHaveAttribute("href", "/documents");
    expect(within(desktopNav).queryByRole("link", { name: "گزارش‌ها" })).toBeNull();

    const blockedModule = within(desktopNav).getByText("گزارش‌ها");
    expect(blockedModule).toHaveAttribute("aria-disabled", "true");
    expect(blockedModule).toHaveAttribute("title", "این ماژول برای حساب شما فعال نیست.");
    expect(blockedModule.closest("a")).toBeNull();
  });
});
