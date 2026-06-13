"use client";

import { ListPlus, Pencil, Trash2 } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentCustomView, DocumentsList } from "@/domains/documents/model";
import {
  createDocumentCustomViewAction,
  deleteDocumentCustomViewAction,
  type DocumentCustomViewActionState,
  updateDocumentCustomViewAction,
} from "@/domains/documents/usecases/manage-document-custom-view-action";

type DocumentCustomViewManagementProps = {
  customViews: DocumentCustomView[];
  filters: DocumentsList["filters"];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentCustomViewActionState = { status: "idle" };
const visibilityOptions = [
  { value: "0", label: documentsCopy.views.private },
  { value: "1", label: documentsCopy.views.shared },
];

export function DocumentCustomViewManagement({
  customViews,
  filters,
  enabled,
  disabledReasonFa,
}: DocumentCustomViewManagementProps) {
  const [createState, createAction] = useActionState(createDocumentCustomViewAction, initialState);
  const [updateState, updateAction] = useActionState(updateDocumentCustomViewAction, initialState);
  const [deleteState, deleteAction] = useActionState(deleteDocumentCustomViewAction, initialState);
  const customViewOptions = customViews.map((view) => ({ value: view.id, label: view.label }));
  const selectedView = customViews.find((view) => view.id === filters.view) ?? customViews[0];
  const hasViews = customViewOptions.length > 0;
  const hasSavedState = Object.entries(filters).some(([key, value]) => key !== "view" && Boolean(value));
  const saveEnabled = enabled && hasSavedState;
  const updateEnabled = saveEnabled && hasViews;
  const deleteEnabled = enabled && hasViews;

  return (
    <section aria-labelledby="documents-custom-view-management-title" aria-label={documentsCopy.views.manageA11y} className="grid gap-4 rounded-lg border border-border bg-surface p-4">
      <div className="grid gap-1">
        <h2 id="documents-custom-view-management-title" className="text-sm font-semibold text-text">
          {documentsCopy.views.manageTitle}
        </h2>
        <p className="text-xs text-text-soft">{documentsCopy.views.manageHint}</p>
        {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
        {!hasSavedState ? <p className="text-xs text-text-soft">{documentsCopy.views.noSavedState}</p> : null}
        {!hasViews ? <p className="text-xs text-text-soft">{documentsCopy.views.noViews}</p> : null}
      </div>

      <form action={createAction} aria-label={documentsCopy.views.createSubmit} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_10rem_auto] md:items-end">
        <CustomViewFilterSnapshot filters={filters} />
        <Input id="createCustomViewLabel" name="label" label={documentsCopy.views.label} disabled={!saveEnabled} />
        <Select
          id="createCustomViewVisibility"
          name="isShared"
          label={documentsCopy.views.visibility}
          options={visibilityOptions}
          disabled={!saveEnabled}
        />
        <CustomViewSubmitButton
          enabled={saveEnabled}
          label={documentsCopy.views.createSubmit}
          pendingLabel={documentsCopy.views.pending}
          icon="create"
        />
        <Input
          id="createCustomViewDescription"
          name="description"
          label={documentsCopy.views.description}
          disabled={!saveEnabled}
          className="md:col-span-3"
        />
        <ActionMessage state={createState} />
      </form>

      <form action={updateAction} aria-label={documentsCopy.views.updateSubmit} className="grid gap-3 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_10rem_auto] md:items-end">
        <CustomViewFilterSnapshot filters={filters} />
        <Select
          id="updateCustomViewId"
          name="viewId"
          label={documentsCopy.views.selected}
          options={customViewOptions}
          defaultValue={selectedView?.id}
          disabled={!updateEnabled}
        />
        <Input
          id="updateCustomViewLabel"
          name="label"
          label={documentsCopy.views.label}
          defaultValue={selectedView?.label ?? ""}
          disabled={!updateEnabled}
        />
        <Select
          id="updateCustomViewVisibility"
          name="isShared"
          label={documentsCopy.views.visibility}
          options={visibilityOptions}
          defaultValue={selectedView?.isShared ? "1" : "0"}
          disabled={!updateEnabled}
        />
        <CustomViewSubmitButton
          enabled={updateEnabled}
          label={documentsCopy.views.updateSubmit}
          pendingLabel={documentsCopy.views.pending}
          icon="update"
        />
        <Input
          id="updateCustomViewDescription"
          name="description"
          label={documentsCopy.views.description}
          defaultValue={selectedView?.description ?? ""}
          disabled={!updateEnabled}
          className="md:col-span-4"
        />
        <Textarea
          id="updateCustomViewReason"
          name="reason"
          label={documentsCopy.views.reason}
          disabled={!updateEnabled}
          className="min-h-20 md:col-span-4"
        />
        <ActionMessage state={updateState} />
      </form>

      <form action={deleteAction} aria-label={documentsCopy.views.deleteSubmit} className="grid gap-3 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <Select
          id="deleteCustomViewId"
          name="viewId"
          label={documentsCopy.views.selected}
          options={customViewOptions}
          defaultValue={selectedView?.id}
          disabled={!deleteEnabled}
        />
        <CustomViewSubmitButton
          enabled={deleteEnabled}
          label={documentsCopy.views.deleteSubmit}
          pendingLabel={documentsCopy.views.pending}
          icon="delete"
          variant="danger"
        />
        <Textarea
          id="deleteCustomViewReason"
          name="reason"
          label={documentsCopy.views.reason}
          disabled={!deleteEnabled}
          className="min-h-20 md:col-span-2"
        />
        <p className="text-xs text-text-soft md:col-span-2">{documentsCopy.views.deletePolicy}</p>
        <ActionMessage state={deleteState} />
      </form>
    </section>
  );
}

function CustomViewFilterSnapshot({ filters }: { filters: DocumentsList["filters"] }) {
  return (
    <>
      {Object.entries(filters).map(([key, value]) =>
        value && key !== "view" ? <input key={key} type="hidden" name={key} value={value} /> : null,
      )}
    </>
  );
}

function ActionMessage({ state }: { state: DocumentCustomViewActionState }) {
  if (!state.messageFa) {
    return null;
  }

  return (
    <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"} md:col-span-full`}>
      {state.messageFa}
    </p>
  );
}

function CustomViewSubmitButton({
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
  const Icon = icon === "create" ? ListPlus : icon === "update" ? Pencil : Trash2;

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
