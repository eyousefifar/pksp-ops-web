import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { DateDisplay } from "@/components/ui/date-display";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fa } from "@/i18n/fa";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { cn } from "@/lib/utils";
import { platformCopy } from "@/domains/platform/copy";
import type { WorkDeskOverview } from "@/domains/platform/model";
import { getWorkDeskOverview } from "@/domains/platform/usecases/get-work-desk-overview";

const metricToneClass = {
  neutral: "border-border bg-surface",
  info: "border-blue-600/20 bg-blue-50",
  success: "border-emerald-600/20 bg-emerald-50",
  warning: "border-amber-600/20 bg-amber-50",
  danger: "border-red-600/20 bg-red-50",
} as const;

export async function WorkDeskScreen() {
  const currentUser = await getCurrentUser();
  const frappeConfig = getFrappeRuntimeConfig();

  if (frappeConfig.status === "enabled" && !currentUser) {
    // QA-011: the work desk is an authenticated ERPNext surface; fixture mode
    // stays available only when ERPNext itself is not configured.
    redirect(`/login?next=${encodeURIComponent("/")}`);
  }

  const overview = await getWorkDeskOverview();
  const moduleAccess = currentUser?.modules;
  const modules = overview.modules.map((module) => {
    const access = moduleAccess?.find((item) => item.code === module.code);

    return {
      ...module,
      canRead: access?.canRead ?? module.canRead,
    };
  });
  const connectionLabel =
    overview.connection.status === "ok"
      ? platformCopy.connection.connected
      : overview.connection.status === "error"
        ? platformCopy.connection.error
        : platformCopy.connection.fixture;

  return (
    <AppShell activeHref="/" currentUser={currentUser} moduleAccess={moduleAccess}>
      <div className="mx-auto grid max-w-[1440px] gap-6">
        <section className="grid gap-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-text">{fa.app.workDesk}</h1>
              <p className="mt-1 text-sm text-text-muted">{fa.app.workDeskSubtitle}</p>
            </div>
            <Badge tone={overview.connection.status === "error" ? "danger" : overview.source === "erpnext" ? "success" : "warning"}>
              {connectionLabel}
            </Badge>
          </div>
          {overview.connection.messageFa ? <p className="text-sm text-text-muted">{overview.connection.messageFa}</p> : null}
        </section>

        <section className="grid gap-3">
          <h2 className="text-base font-semibold text-text">{platformCopy.sections.metrics}</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {overview.metrics.map((metric) => (
              <div
                key={metric.id}
                className={cn("grid min-h-24 rounded-lg border p-4", metricToneClass[metric.tone])}
              >
                <div className="text-sm text-text-muted">{metric.labelFa}</div>
                <div className="mt-2 text-3xl font-bold text-text">{new Intl.NumberFormat("fa-IR").format(metric.value)}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1fr_22rem]">
          <div className="grid gap-3">
            <h2 className="text-base font-semibold text-text">{platformCopy.sections.queue}</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{platformCopy.table.id}</TableHead>
                  <TableHead>{platformCopy.table.title}</TableHead>
                  <TableHead>{platformCopy.table.module}</TableHead>
                  <TableHead>{platformCopy.table.owner}</TableHead>
                  <TableHead>{platformCopy.table.status}</TableHead>
                  <TableHead>{platformCopy.table.dueAt}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {overview.queueItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold">
                      <Link href={item.href}>{item.id}</Link>
                    </TableCell>
                    <TableCell>{item.title}</TableCell>
                    <TableCell>{item.moduleLabelFa}</TableCell>
                    <TableCell>{item.owner}</TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>{item.dueAt ? <DateDisplay value={item.dueAt} withTime /> : "بدون مهلت"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3">
            <h2 className="text-base font-semibold text-text">{platformCopy.sections.modules}</h2>
            <div className="grid gap-3">
              {modules.map((module) => (
                <ModuleCard key={module.code} module={module} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

type ModuleCardProps = {
  module: WorkDeskOverview["modules"][number];
};

function ModuleCard({ module }: ModuleCardProps) {
  const content = (
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="font-semibold text-text">{module.labelFa}</div>
        <div className="mt-1 text-xs text-text-muted">{module.canRead ? module.phase : "دسترسی ندارید"}</div>
      </div>
      <Badge tone={module.canRead && module.pendingCount > 0 ? "warning" : "neutral"}>
        {new Intl.NumberFormat("fa-IR").format(module.canRead ? module.pendingCount : 0)}
      </Badge>
    </div>
  );

  if (!module.canRead) {
    return (
      <div aria-disabled="true" className="grid min-h-20 rounded-lg border border-border bg-surface p-4 opacity-55">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={module.href}
      className="grid min-h-20 rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      {content}
    </Link>
  );
}
