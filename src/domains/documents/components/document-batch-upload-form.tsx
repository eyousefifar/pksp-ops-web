"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Files } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import { documentAllowedExtensions } from "@/domains/documents/model";
import {
  batchUploadDocumentsAction,
  type DocumentBatchUploadActionState,
} from "@/domains/documents/usecases/batch-upload-documents-action";

type DocumentBatchUploadFormProps = {
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentBatchUploadActionState = { status: "idle" };
const acceptedFileTypes = documentAllowedExtensions.map((extension) => `.${extension}`).join(",");
const categoryOptions = [
  { value: "contract", label: documentsCopy.category.contract },
  { value: "technical", label: documentsCopy.category.technical },
  { value: "financial", label: documentsCopy.category.financial },
  { value: "meeting", label: documentsCopy.category.meeting },
  { value: "correspondence", label: documentsCopy.category.correspondence },
  { value: "policy", label: documentsCopy.category.policy },
];
const namingModeOptions = [
  { value: "file_name", label: documentsCopy.batchUpload.namingByFileName },
  { value: "sequence", label: documentsCopy.batchUpload.namingBySequence },
];

export function DocumentBatchUploadForm({ enabled, disabledReasonFa }: DocumentBatchUploadFormProps) {
  const [state, formAction] = useActionState(batchUploadDocumentsAction, initialState);
  const router = useRouter();
  const fileInputId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentBatchUploadActionState | null>(null);
  const [selectedCount, setSelectedCount] = useState(0);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    formRef.current?.reset();
    setSelectedCount(0);
    router.refresh();
  }, [router, state]);

  const selectedLabel =
    selectedCount > 0
      ? documentsCopy.batchUpload.selectedCount.replace("{count}", new Intl.NumberFormat("fa-IR").format(selectedCount))
      : documentsCopy.batchUpload.noFiles;

  return (
    <section
      aria-labelledby="documents-batch-upload-title"
      aria-label={documentsCopy.batchUpload.manageA11y}
      className="grid gap-4 rounded-lg border border-border bg-surface p-4"
    >
      <div className="grid gap-1">
        <h2 id="documents-batch-upload-title" className="text-sm font-semibold text-text">
          {documentsCopy.batchUpload.title}
        </h2>
        <p className="text-xs leading-5 text-text-soft">{documentsCopy.batchUpload.hint}</p>
      </div>
      <form ref={formRef} action={formAction} aria-label={documentsCopy.batchUpload.submit} className="grid gap-4">
        <div className="grid gap-1.5 text-sm font-medium text-text">
          <label htmlFor={fileInputId}>{documentsCopy.batchUpload.file}</label>
          <input
            id={fileInputId}
            type="file"
            name="files"
            accept={acceptedFileTypes}
            multiple
            disabled={!enabled}
            aria-describedby="documents-batch-upload-policy"
            onChange={(event) => setSelectedCount(event.target.files?.length ?? 0)}
            className="sr-only"
          />
          <div className="flex min-h-10 items-center gap-2 rounded-md border border-border-strong bg-surface px-2 py-1">
            <label
              htmlFor={fileInputId}
              aria-disabled={!enabled}
              className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-md border px-3 text-xs font-medium ${
                enabled
                  ? "cursor-pointer border-border-strong bg-surface-subtle text-text hover:bg-surface"
                  : "cursor-not-allowed border-border bg-surface-subtle text-text-soft"
              }`}
            >
              <Files size={15} aria-hidden="true" />
              {documentsCopy.batchUpload.chooseFiles}
            </label>
            <span className="min-w-0 flex-1 truncate text-xs font-normal text-text-muted" dir="auto">
              {selectedLabel}
            </span>
          </div>
          <span id="documents-batch-upload-policy" className="text-xs leading-5 text-text-soft">
            {documentsCopy.batchUpload.policy}
          </span>
        </div>

        <div className="grid gap-1">
          <p className="text-xs text-text-soft">{documentsCopy.metadataEdit.limitsHelp}</p>
          <p className="text-xs text-text-soft">{documentsCopy.metadataEdit.tagsHelp}</p>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          <Input id="batchUploadTitle" name="title" label={documentsCopy.batchUpload.titlePrefix} disabled={!enabled} />
          <Select
            id="batchUploadCategory"
            name="category"
            label={documentsCopy.table.category}
            defaultValue="meeting"
            options={categoryOptions}
            disabled={!enabled}
          />
          <Select
            id="batchUploadNamingMode"
            name="namingMode"
            label={documentsCopy.batchUpload.namingMode}
            defaultValue="file_name"
            options={namingModeOptions}
            disabled={!enabled}
          />
          <Input id="batchUploadOwner" name="owner" label={documentsCopy.table.owner} disabled={!enabled} />
          <Input id="batchUploadDepartment" name="department" label={documentsCopy.detail.department} disabled={!enabled} />
          <Input id="batchUploadFolder" name="folder" label={documentsCopy.detail.folder} disabled={!enabled} />
          <Input id="batchUploadClassification" name="classification" label={documentsCopy.detail.classification} disabled={!enabled} />
          <Input id="batchUploadProject" name="project" label={documentsCopy.detail.project} disabled={!enabled} />
          <Input id="batchUploadRelatedRecord" name="relatedRecord" label={documentsCopy.detail.relatedRecord} disabled={!enabled} />
          <Input id="batchUploadTagsText" name="tagsText" label={documentsCopy.batchUpload.tagsText} disabled={!enabled} />
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <Textarea id="batchUploadDescription" name="description" label={documentsCopy.metadataEdit.description} disabled={!enabled} />
          <Textarea id="batchUploadImpactNote" name="impactNote" label={documentsCopy.detail.impactNote} disabled={!enabled} />
          <Textarea
            id="batchUploadReason"
            name="reason"
            label={documentsCopy.batchUpload.reason}
            disabled={!enabled}
            className="lg:col-span-2"
          />
        </div>

        {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
        {state.messageFa ? (
          <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
            {state.messageFa}
          </p>
        ) : null}
        {state.status === "success" && state.result?.items.length ? (
          <div className="grid gap-1 text-xs text-text-muted">
            {state.result.items.slice(0, 5).map((item) => (
              <p key={`${item.fileName}-${item.documentName ?? item.status}`}>
                {item.fileName}: {item.documentName ?? item.message ?? item.status}
              </p>
            ))}
          </div>
        ) : null}
        <SubmitButton enabled={enabled} />
      </form>
    </section>
  );
}

function SubmitButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      variant={enabled ? "primary" : "secondary"}
      disabled={!enabled || status.pending}
      className="justify-self-start disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      <Files size={16} aria-hidden="true" />
      {status.pending ? documentsCopy.batchUpload.pending : documentsCopy.batchUpload.submit}
    </Button>
  );
}
