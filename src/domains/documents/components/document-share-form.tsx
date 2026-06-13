"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DateDisplay } from "@/components/ui/date-display";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentShare } from "@/domains/documents/model";
import {
  shareDocumentAction,
  type DocumentShareActionState,
} from "@/domains/documents/usecases/share-document-action";
import {
  revokeDocumentShareAction,
  type DocumentShareRevokeActionState,
} from "@/domains/documents/usecases/revoke-document-share-action";

type DocumentShareFormProps = {
  documentName: string;
  shares: DocumentShare[];
  enabled: boolean;
  revokeEnabled: boolean;
  disabledReasonFa?: string;
  revokeDisabledReasonFa?: string;
};

const initialState: DocumentShareActionState = { status: "idle" };
const initialRevokeState: DocumentShareRevokeActionState = { status: "idle" };

export function DocumentShareForm({
  documentName,
  shares,
  enabled,
  revokeEnabled,
  disabledReasonFa,
  revokeDisabledReasonFa,
}: DocumentShareFormProps) {
  const [state, formAction] = useActionState(shareDocumentAction, initialState);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentShareActionState | null>(null);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    formRef.current?.reset();
    router.refresh();
  }, [router, state]);

  return (
    <div className="grid gap-4">
      <form ref={formRef} action={formAction} aria-label={documentsCopy.share.title} className="grid gap-3">
        <input type="hidden" name="documentName" value={documentName} />
        <p className="text-xs text-text-soft">{documentsCopy.share.policy}</p>
        <Input
          type="email"
          name="recipient"
          label={documentsCopy.share.recipient}
          placeholder="user@example.com"
          dir="ltr"
          disabled={!enabled}
        />
        <Input
          type="text"
          inputMode="numeric"
          name="expiresAt"
          label={documentsCopy.share.expiresAt}
          placeholder="۲۰۳۱-۰۶-۰۲"
          disabled={!enabled}
        />
        <p className="text-xs text-text-soft">{documentsCopy.share.expiresAtHelp}</p>
        <Textarea name="message" label={documentsCopy.share.message} disabled={!enabled} />
        {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
        {state.messageFa ? (
          <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
            {state.messageFa}
          </p>
        ) : null}
        <SubmitButton enabled={enabled} />
      </form>
      <section className="border-t border-border pt-4">
        <h3 className="text-sm font-semibold text-text">{documentsCopy.share.activeShares}</h3>
        {shares.length > 0 ? (
          <div className="mt-3 grid gap-3">
            {shares.map((share) => (
              <DocumentShareItem
                key={share.id}
                documentName={documentName}
                share={share}
                enabled={revokeEnabled}
                disabledReasonFa={revokeDisabledReasonFa}
              />
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-text-muted">{documentsCopy.share.noActiveShares}</p>
        )}
      </section>
    </div>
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
      {status.pending ? documentsCopy.share.pending : documentsCopy.share.submit}
    </Button>
  );
}

function DocumentShareItem({
  documentName,
  share,
  enabled,
  disabledReasonFa,
}: {
  documentName: string;
  share: DocumentShare;
  enabled: boolean;
  disabledReasonFa?: string;
}) {
  const [state, formAction] = useActionState(revokeDocumentShareAction, initialRevokeState);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentShareRevokeActionState | null>(null);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    formRef.current?.reset();
    router.refresh();
  }, [router, state]);

  return (
    <div data-testid="document-share-item" className="grid gap-3 rounded-md border border-border bg-surface-subtle p-3">
      <div className="grid gap-1 text-sm">
        <div className="font-medium text-text" dir="ltr">
          {share.recipient}
        </div>
        <div className="text-xs text-text-soft">
          {documentsCopy.share.sharedBy}: {share.sharedBy}
        </div>
        <div className="text-xs text-text-soft">
          {documentsCopy.share.sharedAt}: <DateDisplay value={share.sharedAt} withTime />
        </div>
        <div className="text-xs text-text-soft">
          {documentsCopy.share.expiresAt}: {share.expiresAt ? <DateDisplay value={share.expiresAt} /> : documentsCopy.share.neverExpires}
        </div>
        {share.message ? <p className="text-xs text-text-muted">{share.message}</p> : null}
      </div>
      <form ref={formRef} action={formAction} aria-label={`${documentsCopy.share.revokeSubmit} – ${share.recipient}`} className="grid gap-2">
        <input type="hidden" name="documentName" value={documentName} />
        <input type="hidden" name="shareId" value={share.id} />
        <Textarea name="reason" label={documentsCopy.share.revokeReason} disabled={!enabled} />
        {disabledReasonFa ? <p className="text-xs text-text-muted">{disabledReasonFa}</p> : null}
        {state.messageFa ? (
          <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
            {state.messageFa}
          </p>
        ) : null}
        <RevokeButton enabled={enabled} />
      </form>
    </div>
  );
}

function RevokeButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      size="sm"
      variant={enabled ? "danger" : "secondary"}
      disabled={!enabled || status.pending}
      className="disabled:border-border disabled:bg-surface disabled:text-text-soft disabled:opacity-100"
    >
      {status.pending ? documentsCopy.share.revokePending : documentsCopy.share.revokeSubmit}
    </Button>
  );
}
