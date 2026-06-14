/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLetterDetail } from "../adapters/frappe/get-letter-detail";
import { correspondenceLetterSchema } from "../model";
import { LetterStatusBadge } from "../components/letter-status-badge";
import { LetterPriorityBadge } from "../components/letter-priority-badge";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { Edit, ArrowLeft, Printer } from "lucide-react";
import { correspondenceCopy } from "../copy";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { listLetterAttachments } from "../workflow/adapters/frappe/letter-attachments";
import { LetterAttachmentPanel } from "../workflow/components/letter-attachment-panel";
import { LetterWorkflowActionPanel } from "../workflow/components/letter-workflow-action-panel";
import { LetterWorkflowTimeline } from "../workflow/components/letter-workflow-timeline";
import { StartLetterWorkflowPanel } from "../workflow/components/start-letter-workflow-panel";
import { getAvailableWorkflowActions } from "../workflow/engine";
import { getLetterWorkflowState, listActiveWorkflowTemplates } from "../workflow/repository";
import { workflowCoarseStatusLabels } from "../workflow/status";

interface LetterDetailScreenProps {
  name: string;
}

export async function LetterDetailScreen({ name }: LetterDetailScreenProps) {
  let letter: ReturnType<typeof correspondenceLetterSchema.parse> | null = null;

  try {
    const raw = await getLetterDetail(name);
    letter = correspondenceLetterSchema.parse(raw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="نامه" />;
  }

  if (!letter) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">{letter.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <LetterStatusBadge status={letter.status} />
            <LetterPriorityBadge priority={letter.priority} />
            <span className="text-sm text-text-muted">{correspondenceCopy.letterTypes[letter.letter_type]}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/correspondence/${encodeURIComponent(name)}/print`}>
            <Button variant="secondary" size="sm">
              <Printer size={14} className="ml-1" />
              چاپ
            </Button>
          </Link>
          <Link href={`/correspondence/${encodeURIComponent(name)}/edit`}>
            <Button variant="secondary" size="sm">
              <Edit size={14} className="ml-1" />
              ویرایش
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        {letter.subject && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.subject}:</span>{" "}
            <span className="text-text">{letter.subject}</span>
          </div>
        )}
        {letter.sender && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.sender}:</span>{" "}
            <span className="text-text">{letter.sender}</span>
          </div>
        )}
        {letter.recipient && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.recipient}:</span>{" "}
            <span className="text-text">{letter.recipient}</span>
          </div>
        )}
        {letter.project && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.project}:</span>{" "}
            <span className="text-text">{letter.project}</span>
          </div>
        )}
        {letter.department && (
          <div className="text-sm">
            <span className="text-text-muted">{correspondenceCopy.fields.department}:</span>{" "}
            <span className="text-text">{letter.department}</span>
          </div>
        )}
        <div className="text-sm text-text-soft">
          <span>آخرین بروزرسانی:</span>{" "}
          <span>{formatJalaliDateTime(letter.modified)}</span>
        </div>
      </div>

      {letter.body && (
        <div className="rounded-lg border border-border bg-surface p-4">
          <h3 className="mb-2 text-sm font-medium">{correspondenceCopy.fields.body}</h3>
          <p className="whitespace-pre-wrap text-sm text-text">{letter.body}</p>
        </div>
      )}

      <LetterWorkflowArea letter={letter} />

      <Link href="/correspondence" className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-text">
        <ArrowLeft size={16} />
        بازگشت به لیست مکاتبات
      </Link>
    </div>
  );
}

async function LetterWorkflowArea({ letter }: { letter: NonNullable<ReturnType<typeof correspondenceLetterSchema.parse>> }) {
  const [user, session] = await Promise.all([getCurrentUser(), readAuthSession()]);
  let workflow = null;
  let workflowError: string | null = null;
  let activeTemplates: Array<{ id: string; name: string }> = [];
  let attachments: Awaited<ReturnType<typeof listLetterAttachments>> = [];

  try {
    workflow = await getLetterWorkflowState(letter.name);
    activeTemplates = (await listActiveWorkflowTemplates(letter.letter_type)).map((template) => ({
      id: template.id,
      name: template.name,
    }));
  } catch (error) {
    workflowError = error instanceof Error ? error.message : "اتصال workflow برقرار نشد.";
  }

  if (session?.sid) {
    try {
      attachments = await listLetterAttachments(letter.name, session.sid);
    } catch {
      attachments = [];
    }
  }

  if (workflowError) {
    return (
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-2 text-base font-semibold text-text">workflow مکاتبات</h2>
        <p className="text-sm text-text-muted">{workflowError}</p>
      </section>
    );
  }

  if (!workflow) {
    return (
      <div className="grid gap-4">
        <StartLetterWorkflowPanel letterName={letter.name} templates={activeTemplates} />
        <LetterAttachmentPanel letterName={letter.name} attachments={attachments} />
      </div>
    );
  }

  const actor = user
    ? {
        email: user.email,
        fullName: user.fullNameFa,
        roles: user.roles,
        department: user.department ?? null,
      }
    : null;
  const actions = actor ? getAvailableWorkflowActions(workflow, letter, actor) : [];
  const owner =
    workflow.instance.currentOwnerUser ?? workflow.instance.currentOwnerRole ?? workflow.instance.currentOwnerDepartment ?? "بدون مسئول";

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
      <div className="grid gap-4">
        <section className="rounded-lg border border-border bg-surface p-4">
          <h2 className="mb-3 text-base font-semibold text-text">وضعیت workflow</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <WorkflowField label="مرحله فعلی" value={workflow.currentStep.labelFa} />
            <WorkflowField label="وضعیت ERPNext" value={workflowCoarseStatusLabels[workflow.instance.coarseStatus]} />
            <WorkflowField label="مسئول فعلی" value={owner} />
          </div>
        </section>
        <LetterWorkflowActionPanel letterName={letter.name} actions={actions} />
        <LetterWorkflowTimeline workflow={workflow} />
      </div>
      <div className="grid content-start gap-4">
        <LetterAttachmentPanel letterName={letter.name} attachments={attachments} />
        <section className="rounded-lg border border-border bg-surface p-4">
          <h2 className="mb-3 text-base font-semibold text-text">امضاها</h2>
          {workflow.signatures.length > 0 ? (
            <div className="grid gap-3">
              {workflow.signatures.map((signature) => (
                <div key={signature.id} className="rounded-md border border-border bg-page p-3">
                  <img src={signature.signatureDataUrl} alt={`امضای ${signature.actorName}`} className="h-20 max-w-full rounded bg-white object-contain" />
                  <p className="mt-2 text-sm font-medium text-text">{signature.actorName}</p>
                  <p className="text-xs text-text-muted">{formatJalaliDateTime(signature.signedAt)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-muted">هنوز امضایی ثبت نشده است.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function WorkflowField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-page p-3">
      <div className="text-xs text-text-muted">{label}</div>
      <div className="mt-1 break-words text-sm font-semibold text-text">{value}</div>
    </div>
  );
}
