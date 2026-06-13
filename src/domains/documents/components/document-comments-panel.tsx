"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateDisplay } from "@/components/ui/date-display";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentComment } from "@/domains/documents/model";
import {
  addDocumentCommentAction,
  type DocumentCommentActionState,
} from "@/domains/documents/usecases/add-document-comment-action";
import {
  resolveDocumentCommentAction,
  type DocumentCommentResolveActionState,
} from "@/domains/documents/usecases/resolve-document-comment-action";

type DocumentCommentsPanelProps = {
  documentName: string;
  comments: DocumentComment[];
  enabled: boolean;
  resolveEnabled: boolean;
  disabledReasonFa?: string;
  resolveDisabledReasonFa?: string;
};

const initialCommentState: DocumentCommentActionState = { status: "idle" };
const initialResolveState: DocumentCommentResolveActionState = { status: "idle" };

export function DocumentCommentsPanel({
  documentName,
  comments,
  enabled,
  resolveEnabled,
  disabledReasonFa,
  resolveDisabledReasonFa,
}: DocumentCommentsPanelProps) {
  const [state, formAction] = useActionState(addDocumentCommentAction, initialCommentState);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentCommentActionState | null>(null);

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
      <form ref={formRef} action={formAction} aria-label={documentsCopy.comments.addTitle} className="grid gap-3">
        <input type="hidden" name="documentName" value={documentName} />
        <p className="text-xs text-text-soft">{documentsCopy.comments.policy}</p>
        <Textarea name="body" label={documentsCopy.comments.body} disabled={!enabled} />
        {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
        {state.messageFa ? (
          <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
            {state.messageFa}
          </p>
        ) : null}
        <AddCommentButton enabled={enabled} />
      </form>
      <section className="border-t border-border pt-4">
        {comments.length > 0 ? (
          <div className="grid divide-y divide-border">
            {comments.map((comment) => (
              <DocumentCommentItem
                key={comment.id}
                documentName={documentName}
                comment={comment}
                resolveEnabled={resolveEnabled}
                disabledReasonFa={resolveDisabledReasonFa}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-text-muted">{documentsCopy.comments.noComments}</p>
        )}
      </section>
    </div>
  );
}

function DocumentCommentItem({
  documentName,
  comment,
  resolveEnabled,
  disabledReasonFa,
}: {
  documentName: string;
  comment: DocumentComment;
  resolveEnabled: boolean;
  disabledReasonFa?: string;
}) {
  const [state, formAction] = useActionState(resolveDocumentCommentAction, initialResolveState);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentCommentResolveActionState | null>(null);
  const isResolved = Boolean(comment.resolvedAt);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    formRef.current?.reset();
    router.refresh();
  }, [router, state]);

  return (
    <article className="grid gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <div className="text-sm font-medium text-text">{comment.author}</div>
          <div className="text-xs text-text-soft">
            <DateDisplay value={comment.createdAt} withTime />
          </div>
        </div>
        <Badge tone={isResolved ? "success" : "warning"}>
          {isResolved ? documentsCopy.comments.resolved : documentsCopy.comments.unresolved}
        </Badge>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-7 text-text-muted">{comment.body}</p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-text-soft">
        <span>{documentsCopy.comments.mentions}:</span>
        {comment.mentions.length > 0
          ? comment.mentions.map((mention) => (
              <Badge key={mention} tone="neutral">
                @{mention}
              </Badge>
            ))
          : documentsCopy.comments.noMentions}
      </div>
      {isResolved ? (
        <div className="grid gap-1 text-xs text-text-soft">
          <div>
            {documentsCopy.comments.resolvedBy}: {comment.resolvedBy ?? "-"}
          </div>
          {comment.resolvedAt ? (
            <div>
              {documentsCopy.comments.resolvedAt}: <DateDisplay value={comment.resolvedAt} withTime />
            </div>
          ) : null}
          {comment.resolveReason ? (
            <div>
              {documentsCopy.comments.resolveReasonLabel}: {comment.resolveReason}
            </div>
          ) : null}
        </div>
      ) : (
        <form ref={formRef} action={formAction} aria-label={`${documentsCopy.comments.resolveTitle} ${comment.author}`} className="grid gap-2 border-t border-border pt-3">
          <input type="hidden" name="documentName" value={documentName} />
          <input type="hidden" name="commentId" value={comment.id} />
          <Textarea name="reason" label={documentsCopy.comments.resolveReason} disabled={!resolveEnabled} />
          {disabledReasonFa ? <p className="text-xs text-text-muted">{disabledReasonFa}</p> : null}
          <ResolveCommentButton enabled={resolveEnabled} />
        </form>
      )}
      {state.messageFa ? (
        <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
          {state.messageFa}
        </p>
      ) : null}
    </article>
  );
}

function AddCommentButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      variant={enabled ? "primary" : "secondary"}
      disabled={!enabled || status.pending}
      className="disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      {status.pending ? documentsCopy.comments.pending : documentsCopy.comments.submit}
    </Button>
  );
}

function ResolveCommentButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      size="sm"
      disabled={!enabled || status.pending}
      className="disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      {status.pending ? documentsCopy.comments.resolvePending : documentsCopy.comments.resolveSubmit}
    </Button>
  );
}
