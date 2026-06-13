"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentDetail } from "@/domains/documents/model";
import {
  updateDocumentFinalStatusAction,
  type DocumentFinalStatusActionState,
} from "@/domains/documents/usecases/update-document-final-status-action";

type DocumentFinalStatusFormProps = {
  document: DocumentDetail["document"];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentFinalStatusActionState = { status: "idle" };
const finalStatusOptions = [
  { value: "draft", label: documentsCopy.finalStatus.draft },
  { value: "in_review", label: documentsCopy.finalStatus.in_review },
  { value: "final", label: documentsCopy.finalStatus.final },
  { value: "obsolete", label: documentsCopy.finalStatus.obsolete },
];

export function DocumentFinalStatusForm({ document, enabled, disabledReasonFa }: DocumentFinalStatusFormProps) {
  const [state, formAction] = useActionState(updateDocumentFinalStatusAction, initialState);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentFinalStatusActionState | null>(null);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    formRef.current?.reset();
    router.refresh();
  }, [router, state]);

  return (
    <form ref={formRef} action={formAction} aria-label={documentsCopy.finalStatusControl.title} className="grid gap-3">
      <input type="hidden" name="documentName" value={document.name} />
      <p className="text-xs text-text-soft">{documentsCopy.finalStatusControl.policy}</p>
      <Select
        id="documentFinalStatus"
        name="finalStatus"
        label={documentsCopy.finalStatusControl.targetStatus}
        defaultValue={document.finalStatus}
        options={finalStatusOptions}
        disabled={!enabled}
      />
      <Textarea id="documentFinalStatusReason" name="reason" label={documentsCopy.finalStatusControl.reason} disabled={!enabled} />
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
      {status.pending ? documentsCopy.finalStatusControl.pending : documentsCopy.finalStatusControl.submit}
    </Button>
  );
}
