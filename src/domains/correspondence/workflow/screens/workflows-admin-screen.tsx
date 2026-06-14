import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/current-user";
import { listWorkflowTemplates } from "@/domains/correspondence/workflow/repository";
import { workflowCoarseStatusLabels } from "@/domains/correspondence/workflow/status";
import { activateWorkflowTemplateAction } from "@/domains/correspondence/workflow/usecases/admin-actions";

export async function WorkflowsAdminScreen() {
  const access = await workflowAdminAccess();
  if (!access.allowed) {
    return <WorkflowAdminMessage title="دسترسی غیرمجاز" message="برای مدیریت workflow مکاتبات باید مدیر سامانه یا مدیر مکاتبات باشید." />;
  }

  let templates;
  try {
    templates = await listWorkflowTemplates();
  } catch (error) {
    return <WorkflowAdminMessage title="پایگاه داده workflow آماده نیست" message={error instanceof Error ? error.message : "اتصال workflow برقرار نشد."} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-text">قالب‌های workflow مکاتبات</h1>
          <p className="mt-1 text-sm text-text-muted">مسیرهای سازمانی نامه‌ها، مرحله‌ها، اقدام‌ها و قوانین بصری را مدیریت کنید.</p>
        </div>
        <Link href="/correspondence/workflows/new">
          <Button variant="primary">
            <Plus size={16} aria-hidden="true" />
            قالب جدید
          </Button>
        </Link>
      </div>

      <div className="grid gap-3">
        {templates.map((template) => (
          <article key={template.id} className="rounded-lg border border-border bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold text-text">{template.name}</h2>
                <p className="mt-1 text-sm text-text-muted">{template.description || "بدون توضیح"}</p>
                <p className="mt-2 text-xs text-text-soft">
                  نوع نامه: {template.appliesToLetterType} | نسخه {template.version} | {template.stepCount} مرحله | {template.transitionCount} اقدام
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {template.isActive ? (
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-700">فعال</span>
                ) : (
                  <form action={activateWorkflowTemplateAction}>
                    <input type="hidden" name="templateId" value={template.id} />
                    <Button type="submit" size="sm" variant="secondary">
                      فعال‌سازی
                    </Button>
                  </form>
                )}
                <Link href={`/correspondence/workflows/${template.id}`}>
                  <Button size="sm" variant="secondary">
                    ویرایش
                  </Button>
                </Link>
              </div>
            </div>
          </article>
        ))}
        {templates.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface p-8 text-center text-sm text-text-muted">
            هنوز قالبی ثبت نشده است. ابتدا migration و seed را اجرا کنید یا یک قالب جدید بسازید.
          </div>
        ) : null}
      </div>

      <div className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-2 text-base font-semibold text-text">وضعیت‌های قابل همگام‌سازی با ERPNext</h2>
        <div className="flex flex-wrap gap-2 text-xs">
          {Object.entries(workflowCoarseStatusLabels).map(([value, label]) => (
            <span key={value} className="rounded-md border border-border bg-page px-2 py-1">
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export async function workflowAdminAccess() {
  const user = await getCurrentUser();
  return {
    allowed: Boolean(user && (user.roles.includes("System Manager") || user.roles.includes("PKSP Correspondence Manager"))),
    user,
  };
}

export function WorkflowAdminMessage({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-6">
      <h1 className="text-lg font-semibold text-text">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-text-muted">{message}</p>
    </div>
  );
}
