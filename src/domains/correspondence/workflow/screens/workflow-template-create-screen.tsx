import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createWorkflowTemplateAction } from "@/domains/correspondence/workflow/usecases/admin-actions";
import { WorkflowAdminMessage, workflowAdminAccess } from "@/domains/correspondence/workflow/screens/workflows-admin-screen";

export async function WorkflowTemplateCreateScreen() {
  const access = await workflowAdminAccess();
  if (!access.allowed) {
    return <WorkflowAdminMessage title="دسترسی غیرمجاز" message="برای ساخت قالب workflow دسترسی مدیر لازم است." />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-text">قالب workflow جدید</h1>
        <p className="mt-1 text-sm text-text-muted">پس از ساخت قالب، مرحله‌ها و اقدام‌ها را در صفحه ویرایش اضافه کنید.</p>
      </div>
      <form action={createWorkflowTemplateAction} className="grid gap-4 rounded-lg border border-border bg-surface p-4">
        <TextInput name="name" label="نام قالب" required />
        <TextInput name="description" label="توضیح" />
        <SelectInput
          name="appliesToLetterType"
          label="نوع نامه"
          options={[
            ["Incoming", "وارده"],
            ["Outgoing", "صادره"],
            ["Internal", "داخلی"],
          ]}
        />
        <TextInput name="version" label="نسخه" type="number" defaultValue="1" required />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" className="h-4 w-4" />
          فعال باشد
        </label>
        <div className="flex gap-2">
          <Button type="submit" variant="primary">
            ساخت قالب
          </Button>
          <Link href="/correspondence/workflows">
            <Button type="button" variant="ghost">
              بازگشت
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}

export function TextInput(props: {
  name: string;
  label: string;
  required?: boolean;
  type?: string;
  defaultValue?: string | number | null;
  placeholder?: string;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-text">
      {props.label}
      <input
        name={props.name}
        required={props.required}
        type={props.type ?? "text"}
        defaultValue={props.defaultValue ?? ""}
        placeholder={props.placeholder}
        className="h-10 rounded-md border border-border-strong bg-page px-3 text-sm"
      />
    </label>
  );
}

export function TextAreaInput(props: { name: string; label: string; defaultValue?: string | null; rows?: number }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-text">
      {props.label}
      <textarea
        name={props.name}
        rows={props.rows ?? 3}
        defaultValue={props.defaultValue ?? ""}
        className="rounded-md border border-border-strong bg-page px-3 py-2 text-sm"
      />
    </label>
  );
}

export function SelectInput(props: {
  name: string;
  label: string;
  options: Array<[string, string]>;
  defaultValue?: string | null;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-text">
      {props.label}
      <select name={props.name} defaultValue={props.defaultValue ?? props.options[0]?.[0]} className="h-10 rounded-md border border-border-strong bg-page px-3 text-sm">
        {props.options.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
