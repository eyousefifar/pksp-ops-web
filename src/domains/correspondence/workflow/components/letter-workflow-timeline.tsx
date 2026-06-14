import { Timeline } from "@/components/ui/timeline";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import type { LetterWorkflowState } from "@/domains/correspondence/workflow/model";

type LetterWorkflowTimelineProps = {
  workflow: LetterWorkflowState;
};

export function LetterWorkflowTimeline({ workflow }: LetterWorkflowTimelineProps) {
  const stepMap = new Map(workflow.definition.steps.map((step) => [step.id, step.labelFa]));
  const items = workflow.events.map((event) => ({
    id: event.id,
    title: event.actionCode ? `${actionLabel(event.actionCode)}: ${stepMap.get(event.toStepId ?? "") ?? event.eventType}` : event.eventType,
    meta: `${event.actorName} - ${formatJalaliDateTime(event.createdAt)}`,
    description: buildDescription(event.reason, event.details),
  }));

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-3 text-base font-semibold text-text">تاریخچه workflow</h2>
      {items.length > 0 ? <Timeline items={items} /> : <p className="text-sm text-text-muted">هنوز رویدادی ثبت نشده است.</p>}
    </section>
  );
}

function actionLabel(actionCode: string) {
  const labels: Record<string, string> = {
    start: "شروع",
    refer_manager: "ارجاع",
    approve_manager: "تایید مدیر",
    approve_finance: "تایید مالی",
    sign: "امضا",
    send: "ارسال",
    archive: "بایگانی",
    return: "برگشت",
    reject: "رد",
  };
  return labels[actionCode] ?? actionCode;
}

function buildDescription(reason: string | null, details: Record<string, string>) {
  const detailText = Object.entries(details)
    .map(([key, value]) => `${key}: ${value}`)
    .join(" | ");
  return [reason, detailText].filter(Boolean).join(" - ") || undefined;
}
