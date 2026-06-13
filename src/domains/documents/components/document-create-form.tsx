"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import {
  createDocumentAction,
  type DocumentCreateActionState,
} from "@/domains/documents/usecases/create-document-action";

type DocumentCreateFormProps = {
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentCreateActionState = { status: "idle" };
const titleRequiredMessage = "عنوان مستند الزامی است.";
const categoryOptions = [
  { value: "contract", label: documentsCopy.category.contract },
  { value: "technical", label: documentsCopy.category.technical },
  { value: "financial", label: documentsCopy.category.financial },
  { value: "meeting", label: documentsCopy.category.meeting },
  { value: "correspondence", label: documentsCopy.category.correspondence },
  { value: "policy", label: documentsCopy.category.policy },
];

export function DocumentCreateForm({ enabled, disabledReasonFa }: DocumentCreateFormProps) {
  const [state, formAction] = useActionState(createDocumentAction, initialState);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const isSuccess = state.status === "success";
  const isDisabled = !enabled || isSuccess;
  const titleError = state.status === "error" && state.messageFa === titleRequiredMessage ? state.messageFa : undefined;
  const formMessageFa = titleError ? undefined : state.messageFa;

  useEffect(() => {
    if (titleError && !isDisabled) {
      // QA-010: server-action validation should guide keyboard users back to
      // the first invalid document field instead of leaving focus on the body.
      titleInputRef.current?.focus();
    }
  }, [isDisabled, titleError]);

  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-1">
        <p className="text-xs text-text-soft">{documentsCopy.metadataEdit.limitsHelp}</p>
        <p className="text-xs text-text-soft">{documentsCopy.create.draftPolicy}</p>
      </div>
      <Input
        ref={titleInputRef}
        name="title"
        label={documentsCopy.metadataEdit.title}
        disabled={isDisabled}
        error={titleError}
      />
      <Select name="category" label={documentsCopy.table.category} defaultValue="meeting" options={categoryOptions} disabled={isDisabled} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input name="owner" label={documentsCopy.table.owner} disabled={isDisabled} />
        <Input name="department" label={documentsCopy.detail.department} disabled={isDisabled} />
        <Input name="folder" label={documentsCopy.detail.folder} disabled={isDisabled} />
        <Input name="classification" label={documentsCopy.detail.classification} disabled={isDisabled} />
        <Input name="project" label={documentsCopy.detail.project} disabled={isDisabled} />
        <Input name="relatedRecord" label={documentsCopy.detail.relatedRecord} disabled={isDisabled} />
      </div>
      <Input name="tagsText" label="برچسب‌ها" aria-describedby="document-create-tags-help" disabled={isDisabled} />
      <p id="document-create-tags-help" className="text-xs text-text-soft">
        {documentsCopy.metadataEdit.tagsHelp}
      </p>
      <Textarea name="description" label={documentsCopy.metadataEdit.description} disabled={isDisabled} />
      <Textarea name="impactNote" label={documentsCopy.detail.impactNote} disabled={isDisabled} />
      {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
      <div aria-live="polite" className="grid gap-2">
        {formMessageFa ? (
          <p className={`text-sm ${isSuccess ? "text-emerald-700" : "text-danger"}`}>{formMessageFa}</p>
        ) : null}
        {isSuccess && state.documentHref ? (
          <Button asChild variant="secondary">
            <Link href={state.documentHref}>{documentsCopy.create.viewCreated}</Link>
          </Button>
        ) : null}
      </div>
      {!isSuccess ? <SubmitButton enabled={enabled} /> : null}
    </form>
  );
}

function SubmitButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      variant={enabled ? "primary" : "secondary"}
      disabled={!enabled || status.pending}
      className="disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      {status.pending ? documentsCopy.create.pending : documentsCopy.create.submit}
    </Button>
  );
}
