"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { Paperclip, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LetterAttachment } from "@/domains/correspondence/workflow/adapters/frappe/letter-attachments";
import {
  uploadLetterAttachmentAction,
  type LetterAttachmentActionState,
} from "@/domains/correspondence/workflow/usecases/runtime-actions";

type LetterAttachmentPanelProps = {
  letterName: string;
  attachments: LetterAttachment[];
};

const initialState: LetterAttachmentActionState = { status: "idle" };

export function LetterAttachmentPanel({ letterName, attachments }: LetterAttachmentPanelProps) {
  const [state, formAction] = useActionState(uploadLetterAttachmentAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.status === "success") {
      router.refresh();
    }
  }, [router, state.status]);

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-text">
        <Paperclip size={16} aria-hidden="true" />
        پیوست‌های نامه
      </h2>
      {attachments.length > 0 ? (
        <ul className="mb-4 grid gap-2">
          {attachments.map((attachment) => (
            <li key={attachment.name} className="flex items-center justify-between gap-3 rounded-md border border-border bg-page p-2 text-sm">
              <span className="min-w-0 break-words">{attachment.fileName}</span>
              <span className="text-xs text-text-muted">{attachment.isPrivate ? "خصوصی" : "عمومی"}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-4 text-sm text-text-muted">هنوز پیوستی برای این نامه ثبت نشده است.</p>
      )}
      <form action={formAction} className="grid gap-3">
        <input type="hidden" name="letterName" value={letterName} />
        <input
          type="file"
          name="file"
          className="rounded-md border border-border-strong bg-page px-3 py-2 text-sm text-text"
        />
        {state.messageFa ? (
          <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
            {state.messageFa}
          </p>
        ) : null}
        <UploadButton />
      </form>
    </section>
  );
}

function UploadButton() {
  const status = useFormStatus();
  return (
    <Button type="submit" variant="secondary" disabled={status.pending}>
      <Upload size={16} aria-hidden="true" />
      {status.pending ? "در حال بارگذاری..." : "بارگذاری پیوست"}
    </Button>
  );
}
