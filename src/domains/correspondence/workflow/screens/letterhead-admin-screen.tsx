import { Button } from "@/components/ui/button";
import { listLetterheads } from "@/domains/correspondence/workflow/repository";
import { upsertLetterheadAction } from "@/domains/correspondence/workflow/usecases/admin-actions";
import {
  TextAreaInput,
  TextInput,
} from "@/domains/correspondence/workflow/screens/workflow-template-create-screen";
import { WorkflowAdminMessage, workflowAdminAccess } from "@/domains/correspondence/workflow/screens/workflows-admin-screen";

export async function LetterheadAdminScreen() {
  const access = await workflowAdminAccess();
  if (!access.allowed) {
    return <WorkflowAdminMessage title="دسترسی غیرمجاز" message="برای مدیریت سربرگ دسترسی مدیر لازم است." />;
  }

  let letterheads;
  try {
    letterheads = await listLetterheads();
  } catch (error) {
    return <WorkflowAdminMessage title="پایگاه داده workflow آماده نیست" message={error instanceof Error ? error.message : "اتصال workflow برقرار نشد."} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-text">سربرگ‌های مکاتبات</h1>
        <p className="mt-1 text-sm text-text-muted">سربرگ و پابرگ چاپ نامه‌ها در خروجی چاپی Next.js استفاده می‌شود.</p>
      </div>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-3 text-base font-semibold text-text">سربرگ جدید</h2>
        <LetterheadForm />
      </section>
      <div className="grid gap-4">
        {letterheads.map((letterhead) => (
          <section key={letterhead.id} className="rounded-lg border border-border bg-surface p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-semibold text-text">{letterhead.titleFa}</h2>
              <span className="text-xs text-text-muted">{letterhead.isDefault ? "پیش‌فرض" : letterhead.active ? "فعال" : "غیرفعال"}</span>
            </div>
            <LetterheadForm letterhead={letterhead} />
          </section>
        ))}
      </div>
    </div>
  );
}

function LetterheadForm({
  letterhead,
}: {
  letterhead?: {
    id: string;
    name: string;
    titleFa: string;
    headerHtml: string;
    footerHtml: string;
    isDefault: boolean;
    active: boolean;
  };
}) {
  return (
    <form action={upsertLetterheadAction} className="grid gap-3 md:grid-cols-2">
      {letterhead ? <input type="hidden" name="id" value={letterhead.id} /> : null}
      <TextInput name="name" label="نام فنی" defaultValue={letterhead?.name} required />
      <TextInput name="titleFa" label="عنوان فارسی" defaultValue={letterhead?.titleFa} required />
      <div className="md:col-span-2">
        <TextAreaInput name="headerHtml" label="HTML سربرگ" defaultValue={letterhead?.headerHtml} rows={4} />
      </div>
      <div className="md:col-span-2">
        <TextAreaInput name="footerHtml" label="HTML پابرگ" defaultValue={letterhead?.footerHtml} rows={3} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isDefault" defaultChecked={letterhead?.isDefault} />
        پیش‌فرض
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={letterhead?.active ?? true} />
        فعال
      </label>
      <Button type="submit" variant="primary" className="md:col-span-2">
        ذخیره سربرگ
      </Button>
    </form>
  );
}
