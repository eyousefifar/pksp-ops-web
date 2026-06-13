"use client";

import { FolderPlus, Pencil, Trash2 } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentFolder } from "@/domains/documents/model";
import {
  createDocumentFolderAction,
  deleteDocumentFolderAction,
  type DocumentFolderActionState,
  renameDocumentFolderAction,
} from "@/domains/documents/usecases/manage-document-folder-action";

type DocumentFolderManagementProps = {
  folders: DocumentFolder[];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentFolderActionState = { status: "idle" };

export function DocumentFolderManagement({ folders, enabled, disabledReasonFa }: DocumentFolderManagementProps) {
  const [createState, createAction] = useActionState(createDocumentFolderAction, initialState);
  const [renameState, renameAction] = useActionState(renameDocumentFolderAction, initialState);
  const [deleteState, deleteAction] = useActionState(deleteDocumentFolderAction, initialState);
  const folderOptions = folders.map((folder) => ({ value: folder.path, label: folder.path }));
  const hasFolders = folderOptions.length > 0;
  const folderSelectionEnabled = enabled && hasFolders;

  return (
    <section aria-labelledby="documents-folder-management-title" className="grid gap-4 rounded-lg border border-border bg-surface p-4">
      <div className="grid gap-1">
        <h2 id="documents-folder-management-title" className="text-sm font-semibold text-text">
          {documentsCopy.library.manageTitle}
        </h2>
        <p className="text-xs text-text-soft">{documentsCopy.library.manageHint}</p>
        {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
        {!hasFolders ? <p className="text-xs text-text-soft">{documentsCopy.library.noFolders}</p> : null}
      </div>

      <form action={createAction} aria-label={documentsCopy.library.createSubmit} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <Input
          id="createFolderPath"
          name="folderPath"
          label={documentsCopy.library.createPath}
          disabled={!enabled}
          placeholder="پروژه‌ها / پروژه جدید"
        />
        <FolderSubmitButton
          enabled={enabled}
          label={documentsCopy.library.createSubmit}
          icon="create"
          pendingLabel={documentsCopy.library.pending}
        />
        <ActionMessage state={createState} />
      </form>

      <form action={renameAction} aria-label={documentsCopy.library.renameSubmit} className="grid gap-3 border-t border-border pt-4 md:grid-cols-3 md:items-end">
        <Select
          id="renameFolderPath"
          name="folderPath"
          label={documentsCopy.library.renameFrom}
          options={folderOptions}
          disabled={!folderSelectionEnabled}
        />
        <Input id="renameNewFolderPath" name="newFolderPath" label={documentsCopy.library.renameTo} disabled={!folderSelectionEnabled} />
        <FolderSubmitButton
          enabled={folderSelectionEnabled}
          label={documentsCopy.library.renameSubmit}
          icon="rename"
          pendingLabel={documentsCopy.library.pending}
        />
        <Textarea
          id="renameFolderReason"
          name="reason"
          label={documentsCopy.library.reason}
          disabled={!folderSelectionEnabled}
          className="min-h-20 md:col-span-3"
        />
        <ActionMessage state={renameState} />
      </form>

      <form action={deleteAction} aria-label={documentsCopy.library.deleteSubmit} className="grid gap-3 border-t border-border pt-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <Select
          id="deleteFolderPath"
          name="folderPath"
          label={documentsCopy.library.deletePath}
          options={folderOptions}
          disabled={!folderSelectionEnabled}
        />
        <FolderSubmitButton
          enabled={folderSelectionEnabled}
          label={documentsCopy.library.deleteSubmit}
          icon="delete"
          variant="danger"
          pendingLabel={documentsCopy.library.pending}
        />
        <Textarea
          id="deleteFolderReason"
          name="reason"
          label={documentsCopy.library.reason}
          disabled={!folderSelectionEnabled}
          className="min-h-20 md:col-span-2"
        />
        <p className="text-xs text-text-soft md:col-span-2">{documentsCopy.library.deletePolicy}</p>
        <ActionMessage state={deleteState} />
      </form>
    </section>
  );
}

function ActionMessage({ state }: { state: DocumentFolderActionState }) {
  if (!state.messageFa) {
    return null;
  }

  return (
    <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"} md:col-span-full`}>
      {state.messageFa}
    </p>
  );
}

function FolderSubmitButton({
  enabled,
  label,
  pendingLabel,
  icon,
  variant = "secondary",
}: {
  enabled: boolean;
  label: string;
  pendingLabel: string;
  icon: "create" | "rename" | "delete";
  variant?: "secondary" | "danger";
}) {
  const status = useFormStatus();
  const Icon = icon === "create" ? FolderPlus : icon === "rename" ? Pencil : Trash2;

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
