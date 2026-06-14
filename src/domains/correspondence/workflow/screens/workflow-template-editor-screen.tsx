import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { WorkflowDefinition } from "@/domains/correspondence/workflow/model";
import {
  activateWorkflowTemplateAction,
  updateWorkflowTemplateAction,
  upsertWorkflowConditionAction,
  upsertWorkflowInputFieldAction,
  upsertWorkflowStepAction,
  upsertWorkflowTransitionAction,
} from "@/domains/correspondence/workflow/usecases/admin-actions";
import { getWorkflowDefinition } from "@/domains/correspondence/workflow/repository";
import { workflowCoarseStatusLabels, workflowCoarseStatusValues } from "@/domains/correspondence/workflow/status";
import {
  SelectInput,
  TextAreaInput,
  TextInput,
} from "@/domains/correspondence/workflow/screens/workflow-template-create-screen";
import { WorkflowAdminMessage, workflowAdminAccess } from "@/domains/correspondence/workflow/screens/workflows-admin-screen";

export async function WorkflowTemplateEditorScreen({ templateId }: { templateId: string }) {
  const access = await workflowAdminAccess();
  if (!access.allowed) {
    return <WorkflowAdminMessage title="دسترسی غیرمجاز" message="برای ویرایش قالب workflow دسترسی مدیر لازم است." />;
  }

  let definition: WorkflowDefinition | null = null;
  try {
    definition = await getWorkflowDefinition(templateId);
  } catch (error) {
    return <WorkflowAdminMessage title="پایگاه داده workflow آماده نیست" message={error instanceof Error ? error.message : "اتصال workflow برقرار نشد."} />;
  }

  if (!definition) {
    return <WorkflowAdminMessage title="قالب پیدا نشد" message="شناسه قالب workflow معتبر نیست." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-text">{definition.template.name}</h1>
          <p className="mt-1 text-sm text-text-muted">ویرایش مرحله‌ها، اقدام‌ها، قوانین و فیلدهای اجباری این قالب.</p>
        </div>
        <Link href="/correspondence/workflows">
          <Button variant="ghost">بازگشت به قالب‌ها</Button>
        </Link>
      </div>

      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-3 text-base font-semibold text-text">مشخصات قالب</h2>
        <form action={updateWorkflowTemplateAction} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="id" value={definition.template.id} />
          <TextInput name="name" label="نام" defaultValue={definition.template.name} required />
          <TextInput name="version" label="نسخه" type="number" defaultValue={definition.template.version} required />
          <SelectInput
            name="appliesToLetterType"
            label="نوع نامه"
            defaultValue={definition.template.appliesToLetterType}
            options={[
              ["Incoming", "وارده"],
              ["Outgoing", "صادره"],
              ["Internal", "داخلی"],
            ]}
          />
          <label className="mt-7 flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked={definition.template.isActive} className="h-4 w-4" />
            فعال
          </label>
          <div className="md:col-span-2">
            <TextAreaInput name="description" label="توضیح" defaultValue={definition.template.description} />
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" variant="primary">ذخیره قالب</Button>
          </div>
        </form>
        <form action={activateWorkflowTemplateAction} className="mt-3">
          <input type="hidden" name="templateId" value={definition.template.id} />
          <Button type="submit" variant="secondary">فعال‌سازی این قالب</Button>
        </form>
      </section>

      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-3 text-base font-semibold text-text">مرحله‌ها</h2>
        <div className="grid gap-3">
          {definition.steps.map((step) => (
            <form key={step.id} action={upsertWorkflowStepAction} className="grid gap-3 rounded-md border border-border bg-page p-3 md:grid-cols-4">
              <input type="hidden" name="id" value={step.id} />
              <input type="hidden" name="templateId" value={definition.template.id} />
              <TextInput name="code" label="کد" defaultValue={step.code} required />
              <TextInput name="labelFa" label="عنوان فارسی" defaultValue={step.labelFa} required />
              <TextInput name="orderIndex" label="ترتیب" type="number" defaultValue={step.orderIndex} />
              <SelectInput name="coarseStatus" label="وضعیت ERPNext" defaultValue={step.coarseStatus} options={coarseStatusOptions()} />
              <SelectInput name="actorType" label="نوع مسئول" defaultValue={step.actorType} options={actorTypeOptions} />
              <TextInput name="actorValue" label="مقدار مسئول" defaultValue={step.actorValue} placeholder="role/user/department" />
              <TextInput name="dueDays" label="مهلت روز" type="number" defaultValue={step.dueDays} />
              <div className="mt-7 flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="isTerminal" defaultChecked={step.isTerminal} />
                  پایانی
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="requiresSignature" defaultChecked={step.requiresSignature} />
                  امضایی
                </label>
              </div>
              <Button type="submit" variant="secondary" className="md:col-span-4">ذخیره مرحله</Button>
            </form>
          ))}
          <form action={upsertWorkflowStepAction} className="grid gap-3 rounded-md border border-dashed border-border-strong bg-page p-3 md:grid-cols-4">
            <input type="hidden" name="templateId" value={definition.template.id} />
            <TextInput name="code" label="کد مرحله جدید" required />
            <TextInput name="labelFa" label="عنوان فارسی" required />
            <TextInput name="orderIndex" label="ترتیب" type="number" defaultValue={definition.steps.length * 10 + 10} />
            <SelectInput name="coarseStatus" label="وضعیت ERPNext" options={coarseStatusOptions()} />
            <SelectInput name="actorType" label="نوع مسئول" options={actorTypeOptions} />
            <TextInput name="actorValue" label="مقدار مسئول" />
            <TextInput name="dueDays" label="مهلت روز" type="number" />
            <Button type="submit" variant="primary" className="md:col-span-4">افزودن مرحله</Button>
          </form>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-3 text-base font-semibold text-text">اقدام‌ها و قوانین</h2>
        <div className="grid gap-4">
          {definition.transitions.map((transition) => (
            <article key={transition.id} className="grid gap-3 rounded-md border border-border bg-page p-3">
              <form action={upsertWorkflowTransitionAction} className="grid gap-3 md:grid-cols-4">
                <input type="hidden" name="id" value={transition.id} />
                <input type="hidden" name="templateId" value={definition.template.id} />
                <SelectInput name="fromStepId" label="از مرحله" defaultValue={transition.fromStepId} options={stepOptions(definition)} />
                <SelectInput name="toStepId" label="به مرحله" defaultValue={transition.toStepId} options={stepOptions(definition)} />
                <TextInput name="actionCode" label="کد اقدام" defaultValue={transition.actionCode} required />
                <TextInput name="labelFa" label="عنوان فارسی" defaultValue={transition.labelFa} required />
                <SelectInput name="assignmentMode" label="تخصیص مقصد" defaultValue={transition.assignmentMode} options={assignmentModeOptions} />
                <TextInput name="sortOrder" label="ترتیب" type="number" defaultValue={transition.sortOrder} />
                <div className="mt-7 flex flex-wrap gap-4 text-sm">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="requiresReason" defaultChecked={transition.requiresReason} />
                    دلیل اجباری
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="requiresSignature" defaultChecked={transition.requiresSignature} />
                    امضا اجباری
                  </label>
                </div>
                <Button type="submit" variant="secondary" className="md:col-span-4">ذخیره اقدام</Button>
              </form>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-md border border-border bg-surface p-3">
                  <h3 className="mb-2 text-sm font-semibold">قوانین بصری</h3>
                  <ul className="mb-3 grid gap-1 text-xs text-text-muted">
                    {transition.conditions.map((condition) => (
                      <li key={condition.id}>{condition.fieldName} {condition.operator} {condition.valueText || "-"}</li>
                    ))}
                    {transition.conditions.length === 0 ? <li>بدون قانون؛ همیشه قابل نمایش است.</li> : null}
                  </ul>
                  <form action={upsertWorkflowConditionAction} className="grid gap-2">
                    <input type="hidden" name="templateId" value={definition.template.id} />
                    <input type="hidden" name="transitionId" value={transition.id} />
                    <TextInput name="fieldName" label="فیلد نامه" placeholder="department" />
                    <SelectInput name="operator" label="عملگر" options={conditionOperatorOptions} />
                    <TextInput name="valueText" label="مقدار" />
                    <TextInput name="priority" label="اولویت" type="number" defaultValue="0" />
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="enabled" defaultChecked />
                      فعال
                    </label>
                    <Button type="submit" size="sm" variant="secondary">افزودن قانون</Button>
                  </form>
                </div>

                <div className="rounded-md border border-border bg-surface p-3">
                  <h3 className="mb-2 text-sm font-semibold">فیلدهای اجباری اقدام</h3>
                  <ul className="mb-3 grid gap-1 text-xs text-text-muted">
                    {transition.inputFields.map((field) => (
                      <li key={field.id}>{field.labelFa} ({field.fieldName}) {field.required ? "- اجباری" : ""}</li>
                    ))}
                    {transition.inputFields.length === 0 ? <li>فیلد اضافه‌ای ندارد.</li> : null}
                  </ul>
                  <form action={upsertWorkflowInputFieldAction} className="grid gap-2">
                    <input type="hidden" name="templateId" value={definition.template.id} />
                    <input type="hidden" name="transitionId" value={transition.id} />
                    <TextInput name="fieldName" label="نام فیلد" placeholder="finance_details" />
                    <TextInput name="labelFa" label="برچسب فارسی" />
                    <SelectInput name="fieldType" label="نوع" options={inputFieldTypeOptions} />
                    <TextAreaInput name="optionsText" label="گزینه‌ها (هر خط یک گزینه)" rows={2} />
                    <TextInput name="sortOrder" label="ترتیب" type="number" defaultValue="0" />
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="required" />
                      اجباری
                    </label>
                    <Button type="submit" size="sm" variant="secondary">افزودن فیلد</Button>
                  </form>
                </div>
              </div>
            </article>
          ))}
          <form action={upsertWorkflowTransitionAction} className="grid gap-3 rounded-md border border-dashed border-border-strong bg-page p-3 md:grid-cols-4">
            <input type="hidden" name="templateId" value={definition.template.id} />
            <SelectInput name="fromStepId" label="از مرحله" options={stepOptions(definition)} />
            <SelectInput name="toStepId" label="به مرحله" options={stepOptions(definition)} />
            <TextInput name="actionCode" label="کد اقدام" required />
            <TextInput name="labelFa" label="عنوان فارسی" required />
            <SelectInput name="assignmentMode" label="تخصیص مقصد" options={assignmentModeOptions} />
            <TextInput name="sortOrder" label="ترتیب" type="number" defaultValue={definition.transitions.length * 10 + 10} />
            <Button type="submit" variant="primary" className="md:col-span-4">افزودن اقدام</Button>
          </form>
        </div>
      </section>
    </div>
  );
}

const actorTypeOptions: Array<[string, string]> = [
  ["none", "بدون مسئول"],
  ["user", "کاربر ثابت"],
  ["role", "نقش ثابت"],
  ["selected_user", "کاربر انتخابی هنگام اقدام"],
  ["selected_role", "نقش انتخابی هنگام اقدام"],
  ["department", "دپارتمان"],
];

const assignmentModeOptions: Array<[string, string]> = [
  ["target_step_actor", "مسئول مرحله مقصد"],
  ["selected_user", "کاربر انتخابی"],
  ["selected_role", "نقش انتخابی"],
  ["none", "بدون تخصیص"],
];

const conditionOperatorOptions: Array<[string, string]> = [
  ["equals", "برابر"],
  ["not_equals", "نابرابر"],
  ["contains", "شامل"],
  ["is_empty", "خالی"],
  ["is_not_empty", "غیرخالی"],
  ["in", "در فهرست"],
];

const inputFieldTypeOptions: Array<[string, string]> = [
  ["text", "متن کوتاه"],
  ["textarea", "متن بلند"],
  ["date", "تاریخ"],
  ["user", "کاربر"],
  ["number", "عدد"],
];

function coarseStatusOptions(): Array<[string, string]> {
  return workflowCoarseStatusValues.map((status) => [status, workflowCoarseStatusLabels[status]]);
}

function stepOptions(definition: WorkflowDefinition): Array<[string, string]> {
  return definition.steps.map((step) => [step.id, step.labelFa]);
}
