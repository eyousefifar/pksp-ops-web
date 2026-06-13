import { Archive, Check, Download, Eye, Filter, ListFilter, Plus, Printer, RotateCcw, Tag, X } from "lucide-react";
import { AppShell } from "@/components/app-shell/app-shell";
import { AmountDisplay, DateDisplay } from "@/components/ui/date-display";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, PermissionState } from "@/components/ui/state";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Timeline } from "@/components/ui/timeline";
import { fa } from "@/i18n/fa";

const tableRows = [
  { id: "CORR-0001", title: "نامه تایید پرداخت پیمانکار", owner: "مدیر مالی", status: "in_review" as const, amount: 2450000000, updatedAt: "2026-06-05T08:45:00+03:30" },
  { id: "DOC-0008", title: "صورتجلسه کمیته خرید", owner: "دبیرخانه", status: "returned" as const, amount: 0, updatedAt: "2026-06-04T14:20:00+03:30" },
  { id: "TASK-0021", title: "تکمیل پیوست فنی", owner: "مدیر پروژه", status: "needs_action" as const, amount: 0, updatedAt: "2026-06-03T11:10:00+03:30" },
  { id: "INV-0042", title: "فاکتور خرید مواد اولیه", owner: "امور مالی", status: "approved" as const, amount: 128500000, updatedAt: "2026-06-02T09:30:00+03:30" },
  { id: "MEM-0015", title: "صورتجلسه کمیته فنی", owner: "دبیرخانه", status: "draft" as const, amount: 0, updatedAt: "2026-06-01T16:00:00+03:30" },
];

const timelineItems = [
  { id: "1", title: "ثبت اولیه", meta: "امروز ۰۸:۴۵", description: "رکورد توسط کاربر درخواست‌کننده ایجاد شد." },
  { id: "2", title: "ارسال برای بررسی", meta: "امروز ۰۹:۱۰", description: "مسئول بعدی برای بررسی تعیین شد." },
  { id: "3", title: "نیازمند اقدام", meta: "امروز ۱۰:۲۰", description: "یک پیوست تکمیلی لازم است." },
];

const colorSwatches = [
  { label: "خنثی ۵۰۰", value: "var(--pksp-gray-500)", text: "var(--pksp-white)" },
  { label: "خنثی ۹۰۰", value: "var(--pksp-gray-900)", text: "var(--pksp-white)" },
  { label: "تأکید", value: "var(--pksp-emerald-600)", text: "var(--pksp-white)" },
  { label: "اطلاعات", value: "var(--pksp-blue-600)", text: "var(--pksp-white)" },
  { label: "هشدار", value: "var(--pksp-amber-600)", text: "var(--pksp-white)" },
  { label: "خطر", value: "var(--pksp-red-600)", text: "var(--pksp-white)" },
];

const sizeTokens = [
  { label: "کنترل کوچک", value: "var(--pksp-size-control-sm)" },
  { label: "دکمه آیکون", value: "var(--pksp-size-icon-button)" },
  { label: "کنترل", value: "var(--pksp-size-control)" },
  { label: "ردیف فشرده", value: "var(--pksp-size-row-compact)" },
  { label: "ردیف", value: "var(--pksp-size-row)" },
  { label: "تاپ‌بار", value: "var(--pksp-size-topbar)" },
];

export function DesignSystemPreview() {
  return (
    <AppShell>
      <div className="mx-auto grid max-w-[1440px] gap-6">
        {/* Header */}
        <section className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="success">مرحله پایه طراحی</Badge>
              <span className="text-xs text-text-soft">مرجع: Ant + Tailwind ERP</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-text">{fa.app.designSystem}</h1>
              <p className="mt-1 text-sm text-text-muted">{fa.app.designSystemSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="primary" size="sm">
              <Plus size={16} />
              جدید
            </Button>
            <IconButton label="چاپ">
              <Printer size={16} />
            </IconButton>
            <IconButton label="دانلود">
              <Download size={16} />
            </IconButton>
          </div>
        </section>

        {/* Token swatches */}
        <section className="grid gap-3 border-t border-border pt-4">
          <h2 className="text-base font-semibold text-text">توکن‌ها</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-surface p-4">
              <h3 className="mb-3 text-sm font-medium text-text-muted">رنگ‌ها</h3>
              <div className="flex flex-wrap gap-2">
                {colorSwatches.map((s) => (
                  <div key={s.label} className="flex items-center gap-2 rounded-md border border-border px-2 py-1.5">
                    <span
                      className="inline-block h-5 w-5 rounded-sm"
                      style={{ background: s.value }}
                    />
                    <span className="text-xs text-text-muted">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <h3 className="mb-3 text-sm font-medium text-text-muted">چگالی / اندازه</h3>
              <div className="flex flex-wrap gap-2">
                {sizeTokens.map((s) => (
                  <div key={s.label} className="flex items-center gap-2 rounded-md border border-border px-2 py-1.5">
                    <span
                      className="inline-block rounded-sm bg-gray-400"
                      style={{ width: "1.25rem", height: s.value }}
                    />
                    <span className="text-xs text-text-muted">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Toolbar / filter bar */}
        <section className="grid gap-3 border-t border-border pt-4">
          <h2 className="text-base font-semibold text-text">نوار ابزار و فیلتر</h2>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[12rem] flex-1">
              <Input placeholder="جستجو در عنوان یا شماره…" />
            </div>
            <Select
              options={[
                { value: "all", label: "همه وضعیت‌ها" },
                { value: "in_review", label: "در حال بررسی" },
                { value: "needs_action", label: "نیازمند اقدام" },
                { value: "approved", label: "تایید شده" },
                { value: "returned", label: "برگشت داده شده" },
              ]}
            />
            <Select
              options={[
                { value: "all", label: "همه مسئولان" },
                { value: "finance", label: "مدیر مالی" },
                { value: "secretariat", label: "دبیرخانه" },
                { value: "project", label: "مدیر پروژه" },
              ]}
            />
            <Button variant="secondary" size="sm">
              <Filter size={16} />
              فیلتر
            </Button>
            <Button variant="ghost" size="sm">
              <ListFilter size={16} />
              نمایش
            </Button>
          </div>
        </section>

        {/* Table + side panel */}
        <section className="grid gap-4 lg:grid-cols-[1fr_22rem]">
          <div className="grid gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-text">فهرست اسناد</h2>
              <span className="text-xs text-text-soft">{tableRows.length} مورد</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>شماره</TableHead>
                  <TableHead>عنوان</TableHead>
                  <TableHead>{fa.fields.owner}</TableHead>
                  <TableHead>{fa.fields.status}</TableHead>
                  <TableHead>مبلغ</TableHead>
                  <TableHead>آخرین تغییر</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.id}</TableCell>
                    <TableCell>{row.title}</TableCell>
                    <TableCell>{row.owner}</TableCell>
                    <TableCell>
                      <StatusBadge status={row.status} />
                    </TableCell>
                    <TableCell>{row.amount > 0 ? <AmountDisplay value={row.amount} /> : "—"}</TableCell>
                    <TableCell>
                      <DateDisplay value={row.updatedAt} withTime />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <IconButton label="مشاهده" className="h-7 w-7">
                          <Eye size={14} />
                        </IconButton>
                        <IconButton label="برچسب" className="h-7 w-7">
                          <Tag size={14} />
                        </IconButton>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3">
            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="mb-3 text-base font-semibold text-text">خلاصه سند</h2>
              <div className="grid gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">شماره</span>
                  <span className="font-medium text-text">CORR-0001</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">وضعیت</span>
                  <StatusBadge status="in_review" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">مسئول</span>
                  <span className="text-text">مدیر مالی</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">مبلغ</span>
                  <span className="font-medium text-text">
                    <AmountDisplay value={2450000000} />
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">تاریخ ثبت</span>
                  <span className="text-text">۱۴۰۵/۰۳/۱۵</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="mb-4 text-base font-semibold text-text">خط زمان</h2>
              <Timeline items={timelineItems} />
            </div>

            <div className="rounded-lg border border-border bg-surface p-4">
              <h2 className="mb-3 text-base font-semibold text-text">اقدام‌ها</h2>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="sm">
                  <Check size={16} />
                  {fa.actions.approve}
                </Button>
                <Button size="sm">
                  <RotateCcw size={16} />
                  {fa.actions.return}
                </Button>
                <Button variant="danger" size="sm">
                  <X size={16} />
                  {fa.actions.reject}
                </Button>
                <Button variant="secondary" size="sm">
                  <Archive size={16} />
                  {fa.actions.archive}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Buttons + StatusBadges */}
        <section className="grid gap-3 border-t border-border pt-4">
          <h2 className="text-base font-semibold text-text">دکمه‌ها و تگ‌های وضعیت</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm">
              <Check size={16} />
              {fa.actions.approve}
            </Button>
            <Button size="sm">
              <RotateCcw size={16} />
              {fa.actions.return}
            </Button>
            <Button variant="danger" size="sm">
              <X size={16} />
              {fa.actions.reject}
            </Button>
            <Button variant="ghost" size="sm">
              <Filter size={16} />
              {fa.actions.filter}
            </Button>
            <Button variant="secondary" size="sm">
              <Archive size={16} />
              {fa.actions.archive}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status="draft" />
            <StatusBadge status="in_review" />
            <StatusBadge status="needs_action" />
            <StatusBadge status="returned" />
            <StatusBadge status="approved" />
            <StatusBadge status="overdue" />
          </div>
        </section>

        {/* States */}
        <section className="grid gap-3 border-t border-border pt-4">
          <h2 className="text-base font-semibold text-text">حالت‌ها</h2>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <EmptyState />
            <LoadingState />
            <ErrorState />
            <PermissionState />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
