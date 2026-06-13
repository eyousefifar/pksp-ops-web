import type { WorkDeskOverview } from "@/domains/platform/model";

export function buildWorkDeskFixture(now = new Date("2026-06-02T10:20:00+03:30")): WorkDeskOverview {
  const generatedAt = now.toISOString();
  // Fixture queue IDs are illustrative, so links go to module lists instead of
  // non-existent detail records that would 404 in local/error fallback states.

  return {
    source: "fixture",
    generatedAt,
    currentUser: {
      fullNameFa: "کاربر نمونه",
      email: "demo@example.com",
    },
    connection: {
      status: "not_configured",
      messageFa: "اتصال ERPNext هنوز روی سرور تنظیم نشده است.",
    },
    metrics: [
      { id: "open-actions", labelFa: "اقدام باز", value: 12, tone: "warning" },
      { id: "in-review", labelFa: "در حال بررسی", value: 7, tone: "info" },
      { id: "overdue", labelFa: "دیرکرد", value: 2, tone: "danger" },
      { id: "completed-today", labelFa: "تکمیل امروز", value: 5, tone: "success" },
    ],
    modules: [
      { code: "CORR", labelFa: "مکاتبات", href: "/correspondence", pendingCount: 4, phase: "MVP-1", canRead: true },
      { code: "DOC", labelFa: "مستندات", href: "/documents", pendingCount: 3, phase: "MVP-1", canRead: true },
      { code: "TASK", labelFa: "کارها", href: "/tasks", pendingCount: 5, phase: "MVP-1", canRead: true },
      { code: "MEET", labelFa: "جلسات", href: "/meetings", pendingCount: 2, phase: "MVP-1", canRead: true },
      { code: "REPORT", labelFa: "گزارش‌ها", href: "/reports", pendingCount: 0, phase: "MVP-2", canRead: true },
    ],
    queueItems: [
      {
        id: "CORR-0001",
        title: "نامه تایید پرداخت پیمانکار",
        moduleCode: "CORR",
        moduleLabelFa: "مکاتبات",
        owner: "مدیر مالی",
        status: "in_review",
        dueAt: "2026-06-03T16:00:00+03:30",
        updatedAt: "2026-06-02T10:20:00+03:30",
        href: "/correspondence",
      },
      {
        id: "DOC-0008",
        title: "صورتجلسه کمیته خرید",
        moduleCode: "DOC",
        moduleLabelFa: "مستندات",
        owner: "دبیرخانه",
        status: "returned",
        dueAt: "2026-06-04T12:00:00+03:30",
        updatedAt: "2026-06-02T09:10:00+03:30",
        href: "/documents",
      },
      {
        id: "TASK-0021",
        title: "تکمیل پیوست فنی",
        moduleCode: "TASK",
        moduleLabelFa: "کارها",
        owner: "مدیر پروژه",
        status: "needs_action",
        dueAt: "2026-06-02T17:00:00+03:30",
        updatedAt: "2026-06-02T08:45:00+03:30",
        href: "/tasks",
      },
    ],
  };
}
