import type { ReactNode } from "react";
import { Bell, LogIn, LogOut, Menu, Search, Settings, UserCircle } from "lucide-react";
import Link from "next/link";
import { logoutAction } from "@/domains/auth/usecases/logout-action";
import { fixtureModuleAccess } from "@/domains/platform/permissions";
import type { CurrentUser } from "@/lib/auth/model";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { fa } from "@/i18n/fa";

type NavigationAccess = {
  labelFa: string;
  href: string;
  canRead: boolean;
};

type AppShellProps = {
  children: ReactNode;
  activeHref?: string;
  currentUser?: CurrentUser | null;
  moduleAccess?: NavigationAccess[];
};

const workDeskNavItem = { labelFa: "میز کار", href: "/", canRead: true };
// QA-031: unfinished global shell affordances must be visibly disabled instead of enabled dead controls.
const unavailableGlobalActionTitles = {
  search: "جستجوی سراسری در این نسخه فعال نیست.",
  notifications: "اعلان‌ها در این نسخه فعال نیست.",
  settings: "تنظیمات در این نسخه فعال نیست.",
};
const unavailableModuleTitle = "این ماژول برای حساب شما فعال نیست.";

export function AppShell({ children, activeHref = "/", currentUser = null, moduleAccess }: AppShellProps) {
  const navItems = [workDeskNavItem, ...(moduleAccess ?? currentUser?.modules ?? fixtureModuleAccess())];

  return (
    <div className="min-h-screen bg-page text-text">
      <aside className="fixed inset-y-0 right-0 hidden w-[var(--pksp-size-sidebar)] border-l border-border bg-surface p-4 lg:block">
        <div className="mb-6">
          <div className="text-base font-bold text-text">{fa.app.name}</div>
          <div className="text-xs text-text-soft">ERPNext + Next.js</div>
        </div>
        <nav aria-label="ناوبری اصلی" className="grid gap-1">
          {navItems.map((item) =>
            item.canRead ? (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  activeHref === item.href
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-text-muted hover:bg-surface-subtle hover:text-text"
                }`}
              >
                {item.labelFa}
              </Link>
            ) : (
              // QA-044: inaccessible modules must not remain keyboard-actionable anchors.
              <span
                key={item.href}
                aria-disabled="true"
                title={unavailableModuleTitle}
                className="rounded-md px-3 py-2 text-sm font-medium text-text-soft opacity-50"
              >
                {item.labelFa}
              </span>
            ),
          )}
        </nav>
      </aside>
      <div className="lg:pr-[var(--pksp-size-sidebar)]">
        <header className="sticky top-0 z-10 flex h-[var(--pksp-size-topbar)] items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur lg:px-6">
          <div className="flex min-w-0 items-center gap-2 text-sm text-text-muted">
            <MobileModuleMenu navItems={navItems} activeHref={activeHref} />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled
              title={unavailableGlobalActionTitles.search}
              className="px-2"
            >
              <Search size={18} aria-hidden="true" />
              <span>{fa.actions.search}</span>
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <IconButton label="اعلان‌ها" disabled title={unavailableGlobalActionTitles.notifications}>
              <Bell size={18} aria-hidden="true" />
            </IconButton>
            <IconButton label="تنظیمات" disabled title={unavailableGlobalActionTitles.settings}>
              <Settings size={18} aria-hidden="true" />
            </IconButton>
            {currentUser ? (
              <form action={logoutAction} className="flex items-center gap-2">
                <div className="hidden items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-text-muted sm:flex">
                  <UserCircle size={18} />
                  <span>{currentUser.fullNameFa}</span>
                </div>
                <IconButton label={fa.actions.logout} type="submit">
                  <LogOut size={18} />
                </IconButton>
              </form>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-surface px-3 text-sm font-medium text-text-muted transition-colors hover:bg-surface-subtle hover:text-text"
              >
                <LogIn size={18} />
                {fa.actions.login}
              </Link>
            )}
          </div>
        </header>
        <main className="p-3 sm:p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

function MobileModuleMenu({ navItems, activeHref }: { navItems: NavigationAccess[]; activeHref: string }) {
  return (
    // QA-005: when the desktop sidebar is hidden, mobile still needs the same access-aware module list.
    <details className="group relative lg:hidden">
      <summary
        aria-label="منوی ماژول‌ها"
        className="inline-flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-md border border-border bg-surface text-text-muted transition-colors hover:bg-surface-subtle hover:text-text [&::-webkit-details-marker]:hidden"
      >
        <Menu size={18} />
      </summary>
      <nav
        aria-label="ناوبری ماژول‌ها"
        className="absolute right-0 top-11 z-20 grid w-72 max-w-[calc(100vw-2rem)] gap-1 rounded-lg border border-border bg-surface p-2 shadow-lg"
      >
        {navItems.map((item) =>
          item.canRead ? (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                activeHref === item.href
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-text-muted hover:bg-surface-subtle hover:text-text"
              }`}
            >
              {item.labelFa}
            </Link>
          ) : (
            <span
              key={item.href}
              aria-disabled="true"
              title={unavailableModuleTitle}
              className="rounded-md px-3 py-2 text-sm font-medium text-text-soft opacity-50"
            >
              {item.labelFa}
            </span>
          ),
        )}
      </nav>
    </details>
  );
}
