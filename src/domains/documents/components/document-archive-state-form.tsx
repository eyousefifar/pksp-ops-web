"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentDetail } from "@/domains/documents/model";
import {
  updateDocumentArchiveStateAction,
  type DocumentArchiveStateActionState,
} from "@/domains/documents/usecases/update-document-archive-state-action";

type DocumentArchiveStateFormProps = {
  document: DocumentDetail["document"];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentArchiveStateActionState = { status: "idle" };
const archiveStateOptions = [
  { value: "active", label: documentsCopy.archiveState.active },
  { value: "semi_active", label: documentsCopy.archiveState.semi_active },
  { value: "inactive", label: documentsCopy.archiveState.inactive },
  { value: "legal_hold", label: documentsCopy.archiveState.legal_hold },
];

export function DocumentArchiveStateForm({ document, enabled, disabledReasonFa }: DocumentArchiveStateFormProps) {
  const [state, formAction] = useActionState(updateDocumentArchiveStateAction, initialState);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentArchiveStateActionState | null>(null);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    formRef.current?.reset();
    router.refresh();
  }, [router, state]);

  return (
    <form ref={formRef} action={formAction} aria-label={documentsCopy.archiveControl.title} className="grid gap-3">
      <input type="hidden" name="documentName" value={document.name} />
      <p className="text-xs text-text-soft">{documentsCopy.archiveControl.policy}</p>
      <Select
        name="archiveState"
        label={documentsCopy.archiveControl.targetState}
        defaultValue={document.archiveState}
        options={archiveStateOptions}
        disabled={!enabled}
      />
      <Input
        type="text"
        inputMode="numeric"
        name="retentionAt"
        label={documentsCopy.archiveControl.retentionAt}
        defaultValue={enabled ? toDateInputValue(document.retentionAt) : ""}
        disabled={!enabled}
      />
      <p className="text-xs text-text-soft">{documentsCopy.archiveControl.retentionAtHelp}</p>
      <Textarea name="reason" label={documentsCopy.archiveControl.reason} disabled={!enabled} />
      {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
      {state.messageFa ? (
        <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
          {state.messageFa}
        </p>
      ) : null}
      <SubmitButton enabled={enabled} />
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
      {status.pending ? documentsCopy.archiveControl.pending : documentsCopy.archiveControl.submit}
    </Button>
  );
}

function toDateInputValue(value: string | null) {
  return toPersianDigits(value?.slice(0, 10) ?? "");
}

function toPersianDigits(value: string) {
  return value.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit);
}
