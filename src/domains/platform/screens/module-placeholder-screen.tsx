import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { StateBlock } from "@/components/ui/state";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import type { PlatformModuleCode } from "@/domains/platform/permissions";
import { resolveModuleRouteState } from "@/domains/platform/route-access";

type ModulePlaceholderScreenProps = {
  code: PlatformModuleCode;
};

type PlaceholderState = {
  badgeLabel: string;
  badgeTone: "neutral" | "info" | "success" | "warning" | "danger";
  title: string;
  description: string;
};

const moduleDescriptions: Record<PlatformModuleCode, string> = {
  CRM: "ورود به مدیریت ارتباط با مشتری، سرنخ‌ها، فرصت‌ها، مشتریان و پایپ‌لاین فروش.",
  CORR: "ورود به صف مکاتبات، ارجاع‌ها، امضاها و پیگیری نامه‌ها.",
  DOC: "ورود به کتابخانه مستندات، نسخه‌ها، برچسب‌ها و بایگانی دیجیتال.",
  TASK: "ورود به کارها، مسئولیت‌ها، مهلت‌ها و پیگیری اقدام‌های روزانه.",
  MEET: "ورود به جلسات، دستور جلسه، صورتجلسه و اقدام‌های پس از جلسه.",
  HR: "ورود به منابع انسانی، درخواست‌های مرخصی، حضور و غیاب و امور کارکنان.",
  PROJ: "ورود به پروژه‌ها، وظایف، زمان‌بندی و پیگیری پیشرفت پروژه.",
  REPORT: "ورود به گزارش‌ها، داشبوردها و نمای مدیریتی permission-safe.",
};

const plannedModulePlaceholders: Partial<Record<PlatformModuleCode, PlaceholderState>> = {
  REPORT: {
    badgeLabel: "MVP-2",
    badgeTone: "neutral",
    title: "گزارش‌ها هنوز در مرحله برنامه‌ریزی MVP-2 هستند.",
    description: "این صفحه فعلا داشبورد، فیلتر یا خروجی عملیاتی ندارد و هنوز گزارش‌های ERPNext را اجرا نمی‌کند.",
  },
};

export async function ModulePlaceholderScreen({ code }: ModulePlaceholderScreenProps) {
  const currentUser = await getCurrentUser();
  const state = resolveModuleRouteState({
    code,
    currentUser,
    frappeConfig: getFrappeRuntimeConfig(),
  });

  if (state.status === "login_required") {
    redirect(`/login?next=${encodeURIComponent(state.nextPath)}`);
  }

  if (state.status === "forbidden") {
    return (
      <AppShell activeHref={state.module.href} currentUser={currentUser} moduleAccess={state.moduleAccess}>
        <div className="mx-auto grid max-w-[1440px] gap-6">
          <PageHeader labelFa={state.module.labelFa} badgeLabel="دسترسی محدود" badgeTone="danger" />
          <StateBlock
            title="شما به این ماژول دسترسی ندارید."
            description="اگر این بخش برای نقش شما لازم است، درخواست دسترسی را از مدیر سامانه پیگیری کنید."
          />
        </div>
      </AppShell>
    );
  }

  // QA-023: planned modules should not display a live ERPNext badge before
  // their report/dashboard contract exists.
  const placeholder =
    state.source === "fixture"
      ? {
          badgeLabel: "داده نمونه",
          badgeTone: "warning" as const,
          title: "این بخش آماده اتصال به داده‌های ERPNext است.",
          description: "پس از پیاده‌سازی DocTypeها و گزارش‌های ERPNext، صف عملیاتی همین‌جا نمایش داده می‌شود.",
        }
      : (plannedModulePlaceholders[state.module.code] ?? {
          badgeLabel: "ERPNext",
          badgeTone: "success" as const,
          title: "این بخش آماده اتصال به داده‌های ERPNext است.",
          description: "پس از پیاده‌سازی DocTypeها و گزارش‌های ERPNext، صف عملیاتی همین‌جا نمایش داده می‌شود.",
        });

  return (
    <AppShell activeHref={state.module.href} currentUser={currentUser} moduleAccess={state.moduleAccess}>
      <div className="mx-auto grid max-w-[1440px] gap-6">
        <PageHeader labelFa={state.module.labelFa} badgeLabel={placeholder.badgeLabel} badgeTone={placeholder.badgeTone} />
        <section className="grid gap-4 lg:grid-cols-[1fr_22rem]">
          <StateBlock title={placeholder.title} description={placeholder.description} />
          <div className="grid content-start gap-3 rounded-lg border border-border bg-surface p-4">
            <h2 className="text-base font-semibold text-text">دامنه ماژول</h2>
            <p className="text-sm text-text-muted">{moduleDescriptions[state.module.code]}</p>
            <div className="text-xs text-text-soft">کد ماژول: {state.module.code}</div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function PageHeader({ labelFa, badgeLabel, badgeTone }: { labelFa: string; badgeLabel: string; badgeTone: PlaceholderState["badgeTone"] }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-text">{labelFa}</h1>
        <p className="mt-1 text-sm text-text-muted">صفحه ورودی ماژول برای ساخت مرحله‌ای MVP</p>
      </div>
      <Badge tone={badgeTone}>{badgeLabel}</Badge>
    </section>
  );
}
