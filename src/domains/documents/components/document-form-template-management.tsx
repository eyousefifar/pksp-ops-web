"use client";

import { Archive, ClipboardList, ListPlus, Pencil } from "lucide-react";
import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateDisplay } from "@/components/ui/date-display";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentFormTemplate } from "@/domains/documents/model";
import {
  createDocumentFormTemplateAction,
  retireDocumentFormTemplateAction,
  type DocumentFormTemplateActionState,
  updateDocumentFormTemplateAction,
} from "@/domains/documents/usecases/manage-document-form-template-action";

type DocumentFormTemplateManagementProps = {
  templates: DocumentFormTemplate[];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentFormTemplateActionState = { status: "idle" };
const categoryOptions = [
  { value: "meeting", label: documentsCopy.category.meeting },
  { value: "contract", label: documentsCopy.category.contract },
  { value: "technical", label: documentsCopy.category.technical },
  { value: "financial", label: documentsCopy.category.financial },
  { value: "correspondence", label: documentsCopy.category.correspondence },
  { value: "policy", label: documentsCopy.category.policy },
];
const statusOptions = [
  { value: "draft", label: documentsCopy.formTemplateStatus.draft },
  { value: "active", label: documentsCopy.formTemplateStatus.active },
  { value: "retired", label: documentsCopy.formTemplateStatus.retired },
];
const fieldTypeOptions = [
  { value: "text", label: documentsCopy.formTemplateFieldType.text },
  { value: "textarea", label: documentsCopy.formTemplateFieldType.textarea },
  { value: "number", label: documentsCopy.formTemplateFieldType.number },
  { value: "date", label: documentsCopy.formTemplateFieldType.date },
  { value: "select", label: documentsCopy.formTemplateFieldType.select },
  { value: "checkbox", label: documentsCopy.formTemplateFieldType.checkbox },
  { value: "file", label: documentsCopy.formTemplateFieldType.file },
  { value: "user", label: documentsCopy.formTemplateFieldType.user },
  { value: "department", label: documentsCopy.formTemplateFieldType.department },
  { value: "project", label: documentsCopy.formTemplateFieldType.project },
];
const requiredOptions = [
  { value: "1", label: documentsCopy.formTemplates.required },
  { value: "0", label: documentsCopy.formTemplates.optional },
];

export function DocumentFormTemplateManagement({
  templates,
  enabled,
  disabledReasonFa,
}: DocumentFormTemplateManagementProps) {
  const [createState, createAction] = useActionState(createDocumentFormTemplateAction, initialState);
  const [updateState, updateAction] = useActionState(updateDocumentFormTemplateAction, initialState);
  const [retireState, retireAction] = useActionState(retireDocumentFormTemplateAction, initialState);
  const templateOptions = templates.map((template) => ({ value: template.id, label: template.label }));
  const selectedTemplate = templates[0];
  const selectedSection = selectedTemplate?.sections[0];
  const selectedField = selectedSection?.fields[0];
  const hasTemplates = templateOptions.length > 0;
  const updateEnabled = enabled && hasTemplates;
  const retireEnabled = enabled && hasTemplates;
  const totalSections = templates.reduce((sum, template) => sum + template.sections.length, 0);
  const totalFields = templates.reduce(
    (sum, template) => sum + template.sections.reduce((sectionSum, section) => sectionSum + section.fields.length, 0),
    0,
  );

  return (
    <section aria-labelledby="documents-form-template-title" aria-label={documentsCopy.formTemplates.manageA11y} className="grid gap-4 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h2 id="documents-form-template-title" className="text-sm font-semibold text-text">
            {documentsCopy.formTemplates.manageTitle}
          </h2>
          <p className="text-xs text-text-soft">{documentsCopy.formTemplates.hint}</p>
          {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
          {templates.length === 0 ? <p className="text-xs text-text-soft">{documentsCopy.formTemplates.empty}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="info">{formatTemplateMetric(documentsCopy.formTemplates.sections, totalSections)}</Badge>
          <Badge tone="success">{formatTemplateMetric(documentsCopy.formTemplates.fields, totalFields)}</Badge>
        </div>
      </div>

      {templates.length > 0 ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {templates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      ) : null}

      <form action={createAction} aria-label={documentsCopy.formTemplates.createSubmit} className="grid gap-3 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_10rem_9rem_auto] md:items-end">
        <input type="hidden" name="sectionId" value="main" />
        <input type="hidden" name="fieldId" value="primary-field" />
        <Input id="createFormTemplateLabel" name="label" label={documentsCopy.formTemplates.template} disabled={!enabled} />
        <Select
          id="createFormTemplateCategory"
          name="category"
          label={documentsCopy.formTemplates.category}
          options={categoryOptions}
          defaultValue="meeting"
          disabled={!enabled}
        />
        <Input id="createFormTemplateVersion" name="version" label={documentsCopy.formTemplates.version} defaultValue="v1.0" disabled={!enabled} />
        <FormTemplateSubmitButton
          enabled={enabled}
          label={documentsCopy.formTemplates.createSubmit}
          pendingLabel={documentsCopy.formTemplates.pending}
          icon="create"
        />
        <Textarea
          id="createFormTemplateDescription"
          name="description"
          label={documentsCopy.formTemplates.description}
          disabled={!enabled}
          className="min-h-20 md:col-span-2"
        />
        <Select
          id="createFormTemplateStatus"
          name="status"
          label={documentsCopy.formTemplates.status}
          options={statusOptions}
          defaultValue="draft"
          disabled={!enabled}
        />
        <Input
          id="createFormTemplateSection"
          name="section"
          label={documentsCopy.formTemplates.section}
          defaultValue={documentsCopy.formTemplates.sampleSection}
          disabled={!enabled}
        />
        <Input
          id="createFormTemplateFieldLabel"
          name="fieldLabel"
          label={documentsCopy.formTemplates.fieldLabel}
          defaultValue={documentsCopy.formTemplates.sampleField}
          disabled={!enabled}
        />
        <Select
          id="createFormTemplateFieldType"
          name="fieldType"
          label={documentsCopy.formTemplates.fieldType}
          options={fieldTypeOptions}
          defaultValue="text"
          disabled={!enabled}
        />
        <Select
          id="createFormTemplateRequired"
          name="required"
          label={documentsCopy.formTemplates.required}
          options={requiredOptions}
          defaultValue="0"
          disabled={!enabled}
        />
        <Textarea
          id="createFormTemplateValidation"
          name="validation"
          label={documentsCopy.formTemplates.validation}
          disabled={!enabled}
          className="min-h-20 md:col-span-2"
        />
        <Textarea
          id="createFormTemplateVisibilityRule"
          name="visibilityRule"
          label={documentsCopy.formTemplates.visibilityRule}
          disabled={!enabled}
          className="min-h-20 md:col-span-2"
        />
        <Textarea
          id="createFormTemplateOptions"
          name="optionsText"
          label={documentsCopy.formTemplates.options}
          disabled={!enabled}
          className="min-h-20 md:col-span-full"
        />
        <ActionMessage state={createState} />
      </form>

      <form
        action={updateAction}
        aria-label={documentsCopy.formTemplates.updateSubmit}
        className="grid gap-3 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_10rem_9rem_auto] md:items-end"
      >
        <input type="hidden" name="sectionId" value={selectedSection?.id ?? "main"} />
        <input type="hidden" name="fieldId" value={selectedField?.id ?? "primary-field"} />
        <Select
          id="updateFormTemplateId"
          name="templateId"
          label={documentsCopy.formTemplates.selected}
          options={templateOptions}
          defaultValue={selectedTemplate?.id}
          disabled={!updateEnabled}
        />
        <Input
          id="updateFormTemplateLabel"
          name="label"
          label={documentsCopy.formTemplates.updateTemplate}
          defaultValue={selectedTemplate?.label ?? ""}
          disabled={!updateEnabled}
        />
        <Select
          id="updateFormTemplateCategory"
          name="category"
          label={documentsCopy.formTemplates.category}
          options={categoryOptions}
          defaultValue={selectedTemplate?.category ?? "meeting"}
          disabled={!updateEnabled}
        />
        <Input
          id="updateFormTemplateVersion"
          name="version"
          label={documentsCopy.formTemplates.version}
          defaultValue={selectedTemplate?.version ?? "v1.0"}
          disabled={!updateEnabled}
        />
        <FormTemplateSubmitButton
          enabled={updateEnabled}
          label={documentsCopy.formTemplates.updateSubmit}
          pendingLabel={documentsCopy.formTemplates.pending}
          icon="update"
        />
        <Textarea
          id="updateFormTemplateDescription"
          name="description"
          label={documentsCopy.formTemplates.description}
          defaultValue={selectedTemplate?.description ?? ""}
          disabled={!updateEnabled}
          className="min-h-20 md:col-span-2"
        />
        <Select
          id="updateFormTemplateStatus"
          name="status"
          label={documentsCopy.formTemplates.status}
          options={statusOptions}
          defaultValue={selectedTemplate?.status ?? "draft"}
          disabled={!updateEnabled}
        />
        <Input
          id="updateFormTemplateSection"
          name="section"
          label={documentsCopy.formTemplates.section}
          defaultValue={selectedSection?.label ?? documentsCopy.formTemplates.sampleSection}
          disabled={!updateEnabled}
        />
        <Input
          id="updateFormTemplateFieldLabel"
          name="fieldLabel"
          label={documentsCopy.formTemplates.fieldLabel}
          defaultValue={selectedField?.label ?? documentsCopy.formTemplates.sampleField}
          disabled={!updateEnabled}
        />
        <Select
          id="updateFormTemplateFieldType"
          name="fieldType"
          label={documentsCopy.formTemplates.updateFieldType}
          options={fieldTypeOptions}
          defaultValue={selectedField?.type ?? "text"}
          disabled={!updateEnabled}
        />
        <Select
          id="updateFormTemplateRequired"
          name="required"
          label={documentsCopy.formTemplates.required}
          options={requiredOptions}
          defaultValue={selectedField?.required ? "1" : "0"}
          disabled={!updateEnabled}
        />
        <Textarea
          id="updateFormTemplateValidation"
          name="validation"
          label={documentsCopy.formTemplates.validation}
          defaultValue={selectedField?.validation ?? ""}
          disabled={!updateEnabled}
          className="min-h-20 md:col-span-2"
        />
        <Textarea
          id="updateFormTemplateVisibilityRule"
          name="visibilityRule"
          label={documentsCopy.formTemplates.updateVisibilityRule}
          defaultValue={selectedField?.visibilityRule ?? ""}
          disabled={!updateEnabled}
          className="min-h-20 md:col-span-2"
        />
        <Textarea
          id="updateFormTemplateOptions"
          name="optionsText"
          label={documentsCopy.formTemplates.updateOptions}
          defaultValue={selectedField?.options.join("\n") ?? ""}
          disabled={!updateEnabled}
          className="min-h-20 md:col-span-2"
        />
        <Textarea
          id="updateFormTemplateReason"
          name="reason"
          label={documentsCopy.formTemplates.reason}
          disabled={!updateEnabled}
          className="min-h-20 md:col-span-full"
        />
        <ActionMessage state={updateState} />
      </form>

      <form action={retireAction} aria-label={documentsCopy.formTemplates.retireSubmit} className="grid gap-3 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <Select
          id="retireFormTemplateId"
          name="templateId"
          label={documentsCopy.formTemplates.selected}
          options={templateOptions}
          defaultValue={selectedTemplate?.id}
          disabled={!retireEnabled}
        />
        <FormTemplateSubmitButton
          enabled={retireEnabled}
          label={documentsCopy.formTemplates.retireSubmit}
          pendingLabel={documentsCopy.formTemplates.pending}
          icon="retire"
          variant="danger"
        />
        <Textarea
          id="retireFormTemplateReason"
          name="reason"
          label={documentsCopy.formTemplates.reason}
          disabled={!retireEnabled}
          className="min-h-20 md:col-span-2"
        />
        <p className="text-xs text-text-soft md:col-span-2">{documentsCopy.formTemplates.retirePolicy}</p>
        <ActionMessage state={retireState} />
      </form>

      <p className="text-xs text-text-soft">{documentsCopy.formTemplates.manageHint}</p>
    </section>
  );
}

function TemplateCard({ template }: { template: DocumentFormTemplate }) {
  const fieldCount = template.sections.reduce((sum, section) => sum + section.fields.length, 0);

  return (
    <article className="grid gap-3 rounded-md border border-border bg-surface-subtle p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <ClipboardList size={16} className="shrink-0 text-text-soft" aria-hidden="true" />
            <h3 className="truncate text-sm font-semibold text-text">{template.label}</h3>
          </div>
          {template.description ? <p className="mt-1 text-xs leading-5 text-text-soft">{template.description}</p> : null}
        </div>
        <Badge tone={template.status === "active" ? "success" : template.status === "draft" ? "warning" : "neutral"}>
          {documentsCopy.formTemplateStatus[template.status]}
        </Badge>
      </div>

      <div className="grid gap-2 text-xs text-text-muted sm:grid-cols-2">
        <FieldRow label={documentsCopy.formTemplates.category} value={template.category ? documentsCopy.category[template.category] : "-"} />
        <FieldRow label={documentsCopy.formTemplates.version} value={template.version} />
        <FieldRow label={documentsCopy.formTemplates.sections} value={new Intl.NumberFormat("fa-IR").format(template.sections.length)} />
        <FieldRow label={documentsCopy.formTemplates.fields} value={new Intl.NumberFormat("fa-IR").format(fieldCount)} />
        <FieldRow label={documentsCopy.formTemplates.usageLabel} value={formatUsage(template.documentCount)} />
        {template.updatedAt ? <FieldRow label="آخرین تغییر" value={<DateDisplay value={template.updatedAt} withTime />} /> : null}
      </div>

      <div className="grid gap-2">
        {template.sections.map((section) => (
          <div key={section.id} className="grid gap-2 rounded-md border border-border bg-surface p-2">
            <div className="text-xs font-semibold text-text">{section.label}</div>
            <div className="grid gap-2">
              {section.fields.map((field) => (
                <div key={field.id} className="grid gap-1 rounded-md bg-surface-subtle p-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-text">{field.label}</span>
                    <Badge tone="neutral">{documentsCopy.formTemplateFieldType[field.type]}</Badge>
                    <Badge tone={field.required ? "danger" : "neutral"}>
                      {field.required ? documentsCopy.formTemplates.required : documentsCopy.formTemplates.optional}
                    </Badge>
                  </div>
                  <FieldLine label={documentsCopy.formTemplates.validation} value={field.validation ?? documentsCopy.formTemplates.noValidation} />
                  <FieldLine
                    label={documentsCopy.formTemplates.visibilityRule}
                    value={field.visibilityRule ?? documentsCopy.formTemplates.noVisibilityRule}
                  />
                  {field.options.length > 0 ? <FieldLine label={documentsCopy.formTemplates.options} value={field.options.join("، ")} /> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

function ActionMessage({ state }: { state: DocumentFormTemplateActionState }) {
  if (!state.messageFa) {
    return null;
  }

  return (
    <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"} md:col-span-full`}>
      {state.messageFa}
    </p>
  );
}

function FormTemplateSubmitButton({
  enabled,
  label,
  pendingLabel,
  icon,
  variant = "secondary",
}: {
  enabled: boolean;
  label: string;
  pendingLabel: string;
  icon: "create" | "update" | "retire";
  variant?: "secondary" | "danger";
}) {
  const status = useFormStatus();
  const Icon = icon === "create" ? ListPlus : icon === "update" ? Pencil : Archive;

  return (
    <Button
      type="submit"
      variant={variant}
      disabled={!enabled || status.pending}
      className="disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      <Icon size={16} aria-hidden="true" />
      {status.pending ? pendingLabel : label}
    </Button>
  );
}

function FieldRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span>{label}</span>
      <span className="font-medium text-text">{value}</span>
    </div>
  );
}

function FieldLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-text-soft">
      {label}: <span className="text-text-muted">{value}</span>
    </div>
  );
}

function formatTemplateMetric(label: string, value: number) {
  return `${label}: ${new Intl.NumberFormat("fa-IR").format(value)}`;
}

function formatUsage(count: number) {
  return documentsCopy.formTemplates.usage.replace("{count}", new Intl.NumberFormat("fa-IR").format(count));
}
