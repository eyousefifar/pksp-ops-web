/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import { getLetterDetail } from "@/domains/correspondence/adapters/frappe/get-letter-detail";
import { correspondenceCopy } from "@/domains/correspondence/copy";
import { correspondenceLetterSchema } from "@/domains/correspondence/model";
import { PrintButton } from "@/domains/correspondence/workflow/components/print-button";
import { getDefaultLetterhead, getLetterWorkflowState } from "@/domains/correspondence/workflow/repository";
import { formatJalaliDateTime } from "@/lib/jalali/format";

export async function LetterPrintScreen({ name }: { name: string }) {
  let letter;
  try {
    letter = correspondenceLetterSchema.parse(await getLetterDetail(name));
  } catch {
    notFound();
  }

  const [workflow, letterhead] = await Promise.all([
    getLetterWorkflowState(letter.name).catch(() => null),
    getDefaultLetterhead().catch(() => null),
  ]);

  return (
    <main className="mx-auto max-w-4xl bg-white p-8 text-slate-900 print:max-w-none print:p-0">
      <div className="mb-8 print:hidden">
        <PrintButton />
      </div>

      <article className="min-h-[900px] rounded-lg border border-slate-200 bg-white p-8 print:border-0">
        {letterhead ? (
          <div dangerouslySetInnerHTML={{ __html: letterhead.headerHtml }} />
        ) : (
          <div className="border-b border-slate-300 pb-4 text-center font-semibold">PKSP</div>
        )}

        <div className="my-8 grid gap-3 text-sm">
          <h1 className="text-center text-xl font-bold">{letter.title}</h1>
          <PrintRow label="شماره" value={letter.name} />
          <PrintRow label={correspondenceCopy.fields.letter_type} value={correspondenceCopy.letterTypes[letter.letter_type]} />
          <PrintRow label={correspondenceCopy.fields.subject} value={letter.subject || "-"} />
          <PrintRow label={correspondenceCopy.fields.sender} value={letter.sender || "-"} />
          <PrintRow label={correspondenceCopy.fields.recipient} value={letter.recipient || "-"} />
          <PrintRow label="تاریخ بروزرسانی" value={formatJalaliDateTime(letter.modified)} />
        </div>

        <section className="my-8 whitespace-pre-wrap leading-8">{letter.body || "متن نامه ثبت نشده است."}</section>

        {workflow ? (
          <section className="mt-10">
            <h2 className="mb-3 border-b border-slate-200 pb-2 font-semibold">خلاصه workflow</h2>
            <div className="grid gap-2 text-sm">
              <PrintRow label="مرحله فعلی" value={workflow.currentStep.labelFa} />
              <PrintRow
                label="مسئول فعلی"
                value={workflow.instance.currentOwnerUser ?? workflow.instance.currentOwnerRole ?? workflow.instance.currentOwnerDepartment ?? "-"}
              />
            </div>
            {workflow.events.length > 0 ? (
              <div className="mt-6">
                <h3 className="mb-2 text-sm font-semibold">خلاصه تاریخچه workflow</h3>
                <ol className="grid gap-2 text-xs text-slate-700">
                  {workflow.events.map((event) => (
                    <li key={event.id} className="rounded-md border border-slate-200 p-2">
                      <div className="font-medium">
                        {event.actionCode ? actionLabel(event.actionCode) : event.eventType}
                        {event.toStepId ? ` - ${workflow.definition.steps.find((step) => step.id === event.toStepId)?.labelFa ?? event.toStepId}` : ""}
                      </div>
                      <div className="text-slate-500">
                        {event.actorName} - {formatJalaliDateTime(event.createdAt)}
                      </div>
                      {buildDescription(event.reason, event.details) ? <p className="mt-1">{buildDescription(event.reason, event.details)}</p> : null}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            {workflow.signatures.length > 0 ? (
              <div className="mt-6 grid grid-cols-2 gap-4">
                {workflow.signatures.map((signature) => (
                  <div key={signature.id} className="rounded-md border border-slate-200 p-3">
                    <img src={signature.signatureDataUrl} alt={`امضای ${signature.actorName}`} className="h-20 max-w-full object-contain" />
                    <p className="mt-2 text-sm font-semibold">{signature.actorName}</p>
                    <p className="text-xs text-slate-500">{formatJalaliDateTime(signature.signedAt)}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        <div className="mt-12">
          {letterhead ? <div dangerouslySetInnerHTML={{ __html: letterhead.footerHtml }} /> : null}
        </div>
      </article>
    </main>
  );
}

function PrintRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3">
      <span className="font-medium text-slate-500">{label}</span>
      <span>{value}</span>
    </div>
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
  return [reason, detailText].filter(Boolean).join(" - ");
}
