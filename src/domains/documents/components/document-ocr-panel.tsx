"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { FileSearch, AlertCircle, CheckCircle, Clock, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateDisplay } from "@/components/ui/date-display";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentOcr, DocumentOcrStatus } from "@/domains/documents/model";
import {
  requestDocumentOcrAction,
  type DocumentOcrRequestActionState,
} from "@/domains/documents/usecases/request-document-ocr-action";

type DocumentOcrPanelProps = {
  documentName: string;
  ocr: DocumentOcr;
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentOcrRequestActionState = { status: "idle" };

export function DocumentOcrPanel({ documentName, ocr, enabled, disabledReasonFa }: DocumentOcrPanelProps) {
  const [state, formAction] = useActionState(requestDocumentOcrAction, initialState);

  return (
    <div className="grid gap-4">
      <OcrStatusHeader status={ocr.status} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <OcrField label={documentsCopy.ocr.status} value={<OcrStatusBadge status={ocr.status} />} />
        <OcrField label={documentsCopy.ocr.language} value={ocr.language ?? "ثبت نشده"} />
        <OcrField label={documentsCopy.ocr.confidence} value={formatOcrConfidence(ocr.confidence)} />
        <OcrField
          label={documentsCopy.ocr.updatedAt}
          value={ocr.updatedAt ? <DateDisplay value={ocr.updatedAt} withTime /> : "ثبت نشده"}
        />
      </div>

      <OcrTextExcerpt ocr={ocr} />

      <form action={formAction} className="grid gap-3">
        <input type="hidden" name="documentName" value={documentName} />
        <Textarea
          name="reason"
          label={documentsCopy.ocr.reason}
          disabled={!enabled}
          placeholder={enabled ? "مثلا: استخراج متن برای جستجوی محتوایی" : undefined}
        />
        {disabledReasonFa ? (
          <p className="flex items-start gap-2 text-sm text-text-muted">
            <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            {disabledReasonFa}
          </p>
        ) : null}
        {state.messageFa ? (
          <p
            aria-live="polite"
            className={`flex items-start gap-2 text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}
          >
            {state.status === "success" ? (
              <CheckCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            )}
            {state.messageFa}
          </p>
        ) : null}
        <SubmitButton enabled={enabled} />
      </form>
    </div>
  );
}

function OcrStatusHeader({ status }: { status: DocumentOcrStatus }) {
  const hint = documentsCopy.ocr.statusHint[status];

  return (
    <div className="flex items-start gap-3 rounded-md border border-border bg-surface-subtle p-3">
      <OcrStatusIcon status={status} />
      <div className="grid gap-0.5">
        <span className="text-sm font-medium text-text">{documentsCopy.ocrStatus[status]}</span>
        <span className="text-xs leading-5 text-text-muted">{hint}</span>
      </div>
    </div>
  );
}

function OcrStatusIcon({ status }: { status: DocumentOcrStatus }) {
  const className = `mt-0.5 shrink-0 ${ocrStatusTextColor(status)}`;

  switch (status) {
    case "ready":
      return <CheckCircle size={18} className={className} aria-hidden="true" />;
    case "pending":
      return <Clock size={18} className={className} aria-hidden="true" />;
    case "failed":
    case "manual_required":
      return <AlertCircle size={18} className={className} aria-hidden="true" />;
    default:
      return <HelpCircle size={18} className={className} aria-hidden="true" />;
  }
}

function OcrTextExcerpt({ ocr }: { ocr: DocumentOcr }) {
  const hasText = Boolean(ocr.textExcerpt);

  return (
    <div className="grid gap-2 rounded-md border border-border bg-surface-subtle p-3">
      <div className="text-xs font-medium text-text-soft">{documentsCopy.ocr.textExcerpt}</div>
      {hasText ? (
        <p className="whitespace-pre-wrap text-sm leading-6 text-text" dir="auto">
          {ocr.textExcerpt}
        </p>
      ) : (
        <p className="text-sm leading-6 text-text-muted">{documentsCopy.ocr.noText}</p>
      )}
      {ocr.status === "manual_required" || ocr.status === "failed" || ocr.status === "not_requested" ? (
        <p className="flex items-start gap-1.5 text-xs leading-5 text-text-soft">
          <HelpCircle size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
          {documentsCopy.ocr.manualFallback}
        </p>
      ) : null}
    </div>
  );
}

function OcrField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-1">
      <div className="text-xs text-text-soft">{label}</div>
      <div className="text-sm font-medium text-text">{value}</div>
    </div>
  );
}

function OcrStatusBadge({ status }: { status: DocumentOcrStatus }) {
  const tone =
    status === "ready"
      ? "success"
      : status === "pending"
        ? "info"
        : status === "failed"
          ? "danger"
          : status === "manual_required"
            ? "warning"
            : "neutral";

  return <Badge tone={tone}>{documentsCopy.ocrStatus[status]}</Badge>;
}

function SubmitButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      variant={enabled ? "primary" : "secondary"}
      disabled={!enabled || status.pending}
      className="justify-self-start disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      <FileSearch size={16} aria-hidden="true" />
      {status.pending ? documentsCopy.ocr.pending : documentsCopy.ocr.submit}
    </Button>
  );
}

function formatOcrConfidence(value: number | null) {
  if (value === null) {
    return "ثبت نشده";
  }

  return new Intl.NumberFormat("fa-IR", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value);
}

function ocrStatusTextColor(status: DocumentOcrStatus) {
  switch (status) {
    case "ready":
      return "text-emerald-600";
    case "pending":
      return "text-sky-600";
    case "failed":
      return "text-danger";
    case "manual_required":
      return "text-amber-600";
    default:
      return "text-text-muted";
  }
}
