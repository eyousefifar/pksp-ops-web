"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import { documentAllowedExtensions } from "@/domains/documents/model";
import {
  uploadDocumentVersionAction,
  type DocumentUploadActionState,
} from "@/domains/documents/usecases/upload-document-version-action";

type DocumentUploadFormProps = {
  documentName: string;
  enabled: boolean;
  isFirstVersion?: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentUploadActionState = { status: "idle" };
const acceptedFileTypes = documentAllowedExtensions.map((extension) => `.${extension}`).join(",");

export function DocumentUploadForm({ documentName, enabled, isFirstVersion = false, disabledReasonFa }: DocumentUploadFormProps) {
  const [state, formAction] = useActionState(uploadDocumentVersionAction, initialState);
  const router = useRouter();
  const fileInputId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentUploadActionState | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>(documentsCopy.upload.noFile);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    formRef.current?.reset();
    setSelectedFileName(documentsCopy.upload.noFile);
    router.refresh();
  }, [router, state]);

  return (
    <form ref={formRef} action={formAction} className="grid gap-3">
      <input type="hidden" name="documentName" value={documentName} />
      <input type="hidden" name="isFirstVersion" value={isFirstVersion ? "1" : "0"} />
      <div className="grid gap-1.5 text-sm font-medium text-text">
        <label htmlFor={fileInputId}>{documentsCopy.upload.file}</label>
        <input
          id={fileInputId}
          type="file"
          name="file"
          accept={acceptedFileTypes}
          disabled={!enabled}
          aria-describedby="document-upload-policy"
          onChange={(event) => setSelectedFileName(event.target.files?.[0]?.name ?? documentsCopy.upload.noFile)}
          className="sr-only"
        />
        <div className="flex min-h-10 items-center gap-2 rounded-md border border-border-strong bg-surface px-2 py-1">
          <label
            htmlFor={fileInputId}
            aria-disabled={!enabled}
            className={`inline-flex h-8 shrink-0 items-center rounded-md border px-3 text-xs font-medium ${
              enabled
                ? "cursor-pointer border-border-strong bg-surface-subtle text-text hover:bg-surface"
                : "cursor-not-allowed border-border bg-surface-subtle text-text-soft"
            }`}
          >
            {documentsCopy.upload.chooseFile}
          </label>
          <span className="min-w-0 flex-1 truncate text-xs font-normal text-text-muted" dir="auto">
            {selectedFileName}
          </span>
        </div>
        <span id="document-upload-policy" className="text-xs text-text-soft">
          {isFirstVersion ? documentsCopy.upload.firstVersionPolicy : documentsCopy.upload.policy}
        </span>
      </div>
      <Textarea name="comment" label={documentsCopy.upload.comment} disabled={!enabled} />
      {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
      {state.messageFa ? <p className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>{state.messageFa}</p> : null}
      {state.status === "success" && state.uploadedVersion ? (
        <p className="text-sm text-text-muted">
          {documentsCopy.upload.uploadedVersion.replace("{version}", state.uploadedVersion.version)}
          {state.uploadedVersion.isCurrent ? ` · ${documentsCopy.upload.currentVersion}` : ""}
        </p>
      ) : null}
      <SubmitButton enabled={enabled} isFirstVersion={isFirstVersion} />
    </form>
  );
}

function SubmitButton({ enabled, isFirstVersion }: { enabled: boolean; isFirstVersion: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      variant={enabled ? "primary" : "secondary"}
      disabled={!enabled || status.pending}
      className="disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      {status.pending ? documentsCopy.upload.pending : isFirstVersion ? documentsCopy.upload.firstVersionSubmit : documentsCopy.upload.submit}
    </Button>
  );
}
