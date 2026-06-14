"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { CheckCircle2, Send, Signature, Undo2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { WorkflowActionResult, WorkflowAvailableAction } from "@/domains/correspondence/workflow/model";
import { performLetterWorkflowAction } from "@/domains/correspondence/workflow/usecases/runtime-actions";
import { SignaturePad } from "@/domains/correspondence/workflow/components/signature-pad";

type LetterWorkflowActionPanelProps = {
  letterName: string;
  actions: WorkflowAvailableAction[];
};

const initialState: WorkflowActionResult = { success: false, messageFa: "" };

export function LetterWorkflowActionPanel({ letterName, actions }: LetterWorkflowActionPanelProps) {
  if (actions.length === 0) {
    return (
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-2 text-base font-semibold text-text">اقدام‌های workflow</h2>
        <p className="text-sm text-text-muted">در این مرحله اقدامی برای شما فعال نیست.</p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-3 text-base font-semibold text-text">اقدام‌های workflow</h2>
      <div className="grid gap-3">
        {actions.map((action) => (
          <WorkflowActionForm key={action.transitionId} letterName={letterName} action={action} />
        ))}
      </div>
    </section>
  );
}

function WorkflowActionForm({ letterName, action }: { letterName: string; action: WorkflowAvailableAction }) {
  const [state, formAction] = useActionState(performLetterWorkflowAction, initialState);
  const router = useRouter();
  const needsAssignee = action.assignmentMode === "selected_user" || action.assignmentMode === "selected_role";

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [router, state.success]);

  return (
    <details className="rounded-md border border-border bg-page p-3">
      <summary className="cursor-pointer text-sm font-semibold text-text">{action.labelFa}</summary>
      <form action={formAction} className="mt-3 grid gap-3">
        <input type="hidden" name="letterName" value={letterName} />
        <input type="hidden" name="transitionId" value={action.transitionId} />
        <p className="text-xs text-text-muted">مرحله مقصد: {action.toStepLabelFa}</p>
        {needsAssignee ? (
          action.assignmentMode === "selected_user" ? (
            <Input name="selectedUser" label="کاربر مقصد" placeholder="manager@example.com" />
          ) : (
            <Input name="selectedRole" label="نقش مقصد" placeholder="Accounts User" />
          )
        ) : null}
        {action.inputFields.map((field) =>
          field.fieldType === "textarea" ? (
            <Textarea key={field.id} name={`field:${field.fieldName}`} label={field.labelFa} rows={3} />
          ) : (
            <Input key={field.id} name={`field:${field.fieldName}`} label={field.labelFa} type={field.fieldType === "number" ? "number" : "text"} />
          ),
        )}
        {action.requiresReason ? <Textarea name="reason" label="دلیل" rows={3} /> : <Input name="reason" label="یادداشت اختیاری" />}
        {action.requiresSignature ? <SignaturePad inputName="signatureDataUrl" /> : null}
        {state.messageFa ? (
          <p aria-live="polite" className={`text-sm ${state.success ? "text-emerald-700" : "text-danger"}`}>
            {state.messageFa}
          </p>
        ) : null}
        <ActionSubmitButton actionCode={action.actionCode} label={action.labelFa} />
      </form>
    </details>
  );
}

function ActionSubmitButton({ actionCode, label }: { actionCode: string; label: string }) {
  const status = useFormStatus();
  const Icon = actionCode.includes("reject") ? XCircle : actionCode.includes("return") ? Undo2 : actionCode.includes("sign") ? Signature : actionCode.includes("send") ? Send : CheckCircle2;

  return (
    <Button type="submit" variant={actionCode.includes("reject") ? "danger" : "primary"} disabled={status.pending}>
      <Icon size={16} aria-hidden="true" />
      {status.pending ? "در حال ثبت..." : label}
    </Button>
  );
}
