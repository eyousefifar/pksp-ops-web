"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { WorkflowActionResult } from "@/domains/correspondence/workflow/model";
import { startLetterWorkflowFormAction } from "@/domains/correspondence/workflow/usecases/runtime-actions";

type StartLetterWorkflowPanelProps = {
  letterName: string;
  templates: Array<{ id: string; name: string }>;
};

const initialState: WorkflowActionResult = { success: false, messageFa: "" };

export function StartLetterWorkflowPanel({ letterName, templates }: StartLetterWorkflowPanelProps) {
  const [state, formAction] = useActionState(startLetterWorkflowFormAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [router, state.success]);

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-2 text-base font-semibold text-text">شروع workflow</h2>
      {templates.length > 0 ? (
        <form action={formAction} className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <input type="hidden" name="letterName" value={letterName} />
          <label className="grid gap-1.5 text-sm font-medium text-text">
            قالب
            <select name="templateId" className="h-10 rounded-md border border-border-strong bg-page px-3 text-sm">
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </label>
          <StartButton />
          {state.messageFa ? (
            <p aria-live="polite" className={`text-sm ${state.success ? "text-emerald-700" : "text-danger"} sm:col-span-2`}>
              {state.messageFa}
            </p>
          ) : null}
        </form>
      ) : (
        <p className="text-sm text-text-muted">قالب workflow فعالی پیدا نشد.</p>
      )}
    </section>
  );
}

function StartButton() {
  const status = useFormStatus();
  return (
    <Button type="submit" variant="primary" className="self-end" disabled={status.pending}>
      {status.pending ? "در حال شروع..." : "شروع workflow"}
    </Button>
  );
}
