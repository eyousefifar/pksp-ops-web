"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentDetail } from "@/domains/documents/model";
import {
  requestDocumentRetentionDisposalAction,
  type DocumentRetentionDisposalActionState,
} from "@/domains/documents/usecases/request-document-retention-disposal-action";

type DocumentRetentionDisposalFormProps = {
  document: DocumentDetail["document"];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentRetentionDisposalActionState = { status: "idle" };

export function DocumentRetentionDisposalForm({ document, enabled, disabledReasonFa }: DocumentRetentionDisposalFormProps) {
  const [state, formAction] = useActionState(requestDocumentRetentionDisposalAction, initialState);
  const router = useRouter();
  const lastRefreshedStateRef = useRef<DocumentRetentionDisposalActionState | null>(null);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    router.refresh();
  }, [router, state]);

  return (
    <form action={formAction} aria-label={documentsCopy.retentionDisposal.title} className="grid gap-3">
      <input type="hidden" name="documentName" value={document.name} />
      <input type="hidden" name="archiveState" value={document.archiveState} />
      <input type="hidden" name="retentionAt" value={document.retentionAt ?? ""} />
      <p className="text-xs text-text-soft">{documentsCopy.retentionDisposal.policy}</p>
      <Textarea name="reason" label={documentsCopy.retentionDisposal.reason} disabled={!enabled} />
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
      {status.pending ? documentsCopy.retentionDisposal.pending : documentsCopy.retentionDisposal.submit}
    </Button>
  );
}
