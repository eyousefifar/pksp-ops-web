import Link from "next/link";
import { CalendarDays, Receipt, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

const hrModules = [
  {
    title: "درخواست مرخصی",
    description: "ثبت و پیگیری درخواست‌های مرخصی کارمندان",
    href: "/hr/leave",
    icon: CalendarDays,
  },
  {
    title: "تنخواه و هزینه‌ها",
    description: "مدیریت درخواست‌های هزینه و تنخواه کارمندان",
    href: "/hr/expense",
    icon: Receipt,
  },
  {
    title: "حضور و غیاب",
    description: "ثبت و پیگیری حضور و غیاب روزانه کارمندان",
    href: "/hr/attendance",
    icon: Clock,
  },
];

export default function HrPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold">منابع انسانی</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {hrModules.map((mod) => (
          <Link
            key={mod.href}
            href={mod.href}
            className="flex items-start gap-4 rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
          >
            <mod.icon size={24} className="mt-0.5 shrink-0 text-text-muted" />
            <div>
              <h2 className="text-sm font-medium text-text">{mod.title}</h2>
              <p className="mt-1 text-xs text-text-soft">{mod.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
