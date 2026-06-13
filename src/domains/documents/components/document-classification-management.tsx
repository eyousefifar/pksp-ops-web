"use client";

import { Layers, Pencil, Trash2 } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentClassificationSummary } from "@/domains/documents/model";
import {
  createDocumentClassificationAction,
  deleteDocumentClassificationAction,
  type DocumentClassificationActionState,
  updateDocumentClassificationAction,
} from "@/domains/documents/usecases/manage-document-classification-action";

type DocumentClassificationManagementProps = {
  classifications: DocumentClassificationSummary[];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentClassificationActionState = { status: "idle" };
const schemeOptions = [
  { value: "subject", label: documentsCopy.classificationScheme.subject },
  { value: "alphabetic", label: documentsCopy.classificationScheme.alphabetic },
  { value: "numeric", label: documentsCopy.classificationScheme.numeric },
  { value: "geographic", label: documentsCopy.classificationScheme.geographic },
  { value: "temporal", label: documentsCopy.classificationScheme.temporal },
  { value: "composite", label: documentsCopy.classificationScheme.composite },
];

export function DocumentClassificationManagement({
  classifications,
  enabled,
  disabledReasonFa,
}: DocumentClassificationManagementProps) {
  const [createState, createAction] = useActionState(createDocumentClassificationAction, initialState);
  const [updateState, updateAction] = useActionState(updateDocumentClassificationAction, initialState);
  const [deleteState, deleteAction] = useActionState(deleteDocumentClassificationAction, initialState);
  const classificationOptions = classifications.map((classification) => ({
    value: classification.id,
    label: classification.label,
  }));
  const selectedClassification = classifications[0];
  const hasClassifications = classificationOptions.length > 0;
  const classificationSelectionEnabled = enabled && hasClassifications;

  return (
    <section aria-labelledby="documents-classification-management-title" aria-label={documentsCopy.classifications.manageA11y} className="grid gap-4 rounded-lg border border-border bg-surface p-4">
      <div className="grid gap-1">
        <h2 id="documents-classification-management-title" className="text-sm font-semibold text-text">
          {documentsCopy.classifications.manageTitle}
        </h2>
        <p className="text-xs text-text-soft">{documentsCopy.classifications.manageHint}</p>
        {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
        {!hasClassifications ? <p className="text-xs text-text-soft">{documentsCopy.classifications.noClassifications}</p> : null}
      </div>

      <form action={createAction} aria-label={documentsCopy.classifications.createSubmit} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_11rem_auto] md:items-end">
        <Input id="createClassificationLabel" name="label" label={documentsCopy.classifications.label} disabled={!enabled} />
        <Select id="createClassificationScheme" name="scheme" label={documentsCopy.classifications.scheme} options={schemeOptions} disabled={!enabled} />
        <ClassificationSubmitButton
          enabled={enabled}
          label={documentsCopy.classifications.createSubmit}
          pendingLabel={documentsCopy.classifications.pending}
          icon="create"
        />
        <Input
          id="createClassificationDescription"
          name="description"
          label={documentsCopy.classifications.description}
          disabled={!enabled}
          className="md:col-span-3"
        />
        <ActionMessage state={createState} />
      </form>

      <form action={updateAction} aria-label={documentsCopy.classifications.updateSubmit} className="grid gap-3 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_11rem_auto] md:items-end">
        <Select
          id="updateClassificationId"
          name="classificationId"
          label={documentsCopy.classifications.selected}
          options={classificationOptions}
          defaultValue={selectedClassification?.id}
          disabled={!classificationSelectionEnabled}
        />
        <Input
          id="updateClassificationLabel"
          name="label"
          label={documentsCopy.classifications.label}
          defaultValue={selectedClassification?.label ?? ""}
          disabled={!classificationSelectionEnabled}
        />
        <Select
          id="updateClassificationScheme"
          name="scheme"
          label={documentsCopy.classifications.scheme}
          options={schemeOptions}
          defaultValue={selectedClassification?.scheme}
          disabled={!classificationSelectionEnabled}
        />
        <ClassificationSubmitButton
          enabled={classificationSelectionEnabled}
          label={documentsCopy.classifications.updateSubmit}
          pendingLabel={documentsCopy.classifications.pending}
          icon="update"
        />
        <Input
          id="updateClassificationDescription"
          name="description"
          label={documentsCopy.classifications.description}
          disabled={!classificationSelectionEnabled}
          className="md:col-span-4"
        />
        <Textarea
          id="updateClassificationReason"
          name="reason"
          label={documentsCopy.classifications.reason}
          disabled={!classificationSelectionEnabled}
          className="min-h-20 md:col-span-4"
        />
        <ActionMessage state={updateState} />
      </form>

      <form action={deleteAction} aria-label={documentsCopy.classifications.deleteSubmit} className="grid gap-3 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <Select
          id="deleteClassificationId"
          name="classificationId"
          label={documentsCopy.classifications.selected}
          options={classificationOptions}
          defaultValue={selectedClassification?.id}
          disabled={!classificationSelectionEnabled}
        />
        <ClassificationSubmitButton
          enabled={classificationSelectionEnabled}
          label={documentsCopy.classifications.deleteSubmit}
          pendingLabel={documentsCopy.classifications.pending}
          icon="delete"
          variant="danger"
        />
        <Textarea
          id="deleteClassificationReason"
          name="reason"
          label={documentsCopy.classifications.reason}
          disabled={!classificationSelectionEnabled}
          className="min-h-20 md:col-span-2"
        />
        <p className="text-xs text-text-soft md:col-span-2">{documentsCopy.classifications.deletePolicy}</p>
        <ActionMessage state={deleteState} />
      </form>
    </section>
  );
}

function ActionMessage({ state }: { state: DocumentClassificationActionState }) {
  if (!state.messageFa) {
    return null;
  }

  return (
    <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"} md:col-span-full`}>
      {state.messageFa}
    </p>
  );
}

function ClassificationSubmitButton({
  enabled,
  label,
  pendingLabel,
  icon,
  variant = "secondary",
}: {
  enabled: boolean;
  label: string;
  pendingLabel: string;
  icon: "create" | "update" | "delete";
  variant?: "secondary" | "danger";
}) {
  const status = useFormStatus();
  const Icon = icon === "create" ? Layers : icon === "update" ? Pencil : Trash2;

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
