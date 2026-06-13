"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Stamp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateDisplay } from "@/components/ui/date-display";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentAppliedDigitalStamp, DocumentDigitalStamp } from "@/domains/documents/model";
import {
  applyDocumentDigitalStampAction,
  reverseDocumentDigitalStampAction,
  type DocumentDigitalStampActionState,
} from "@/domains/documents/usecases/manage-document-digital-stamp-action";

type DocumentDigitalStampPanelProps = {
  documentName: string;
  stamps: DocumentDigitalStamp[];
  appliedStamp: DocumentAppliedDigitalStamp | null;
  applyEnabled: boolean;
  reverseEnabled: boolean;
  applyDisabledReasonFa?: string;
  reverseDisabledReasonFa?: string;
};

const initialState: DocumentDigitalStampActionState = { status: "idle" };

export function DocumentDigitalStampPanel({
  documentName,
  stamps,
  appliedStamp,
  applyEnabled,
  reverseEnabled,
  applyDisabledReasonFa,
  reverseDisabledReasonFa,
}: DocumentDigitalStampPanelProps) {
  const [applyState, applyAction] = useActionState(applyDocumentDigitalStampAction, initialState);
  const [reverseState, reverseAction] = useActionState(reverseDocumentDigitalStampAction, initialState);
  const stampOptions = stamps.map((stamp) => ({ value: stamp.id, label: stamp.label }));
  const canChooseStamp = applyEnabled && stampOptions.length > 0;

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <div className="text-xs font-medium text-text-soft">{documentsCopy.digitalStamp.available}</div>
        {stamps.length > 0 ? (
          <div className="grid gap-2">
            {stamps.map((stamp) => (
              <div key={stamp.id} className="grid gap-1 rounded-md border border-border bg-surface-subtle p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text">{stamp.label}</span>
                  <Badge tone="warning">{documentsCopy.archiveState[stamp.archiveState]}</Badge>
                </div>
                {stamp.description ? <p className="text-xs leading-5 text-text-soft">{stamp.description}</p> : null}
                <p className="text-xs text-text-soft">
                  {stamp.requiresRetentionDate ? documentsCopy.digitalStamp.retentionAtHelp : documentsCopy.digitalStamp.retentionOptional}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-text-muted">{documentsCopy.digitalStamp.noStamps}</p>
        )}
      </div>

      <div className="grid gap-2 rounded-md border border-border bg-surface-subtle p-3">
        <div className="text-xs font-medium text-text-soft">{documentsCopy.digitalStamp.active}</div>
        {appliedStamp ? (
          <div className="grid gap-2 text-sm">
            <FieldRow label={documentsCopy.digitalStamp.stamp} value={appliedStamp.label} />
            <FieldRow label={documentsCopy.digitalStamp.targetArchiveState} value={documentsCopy.archiveState[appliedStamp.archiveState]} />
            <FieldRow
              label={documentsCopy.digitalStamp.retentionAt}
              value={appliedStamp.retentionAt ? <DateDisplay value={appliedStamp.retentionAt} /> : "بدون تاریخ"}
            />
            <FieldRow label={documentsCopy.digitalStamp.appliedBy} value={appliedStamp.appliedBy} />
            <FieldRow label={documentsCopy.digitalStamp.appliedAt} value={<DateDisplay value={appliedStamp.appliedAt} withTime />} />
            <FieldRow
              label={documentsCopy.digitalStamp.reversible}
              value={appliedStamp.reversible ? documentsCopy.digitalStamp.reversible : documentsCopy.digitalStamp.notReversible}
            />
            <p className="text-xs leading-5 text-text-soft">{appliedStamp.reason}</p>
          </div>
        ) : (
          <p className="text-sm text-text-muted">{documentsCopy.digitalStamp.noActive}</p>
        )}
      </div>

      <form action={applyAction} aria-label={documentsCopy.digitalStamp.applyTitle} className="grid gap-3 border-t border-border pt-3">
        <input type="hidden" name="documentName" value={documentName} />
        <Select
          id="documentDigitalStampApply"
          name="stampId"
          label={documentsCopy.digitalStamp.stamp}
          options={stampOptions}
          disabled={!canChooseStamp}
        />
        <Input
          id="documentDigitalStampRetentionAt"
          type="text"
          inputMode="numeric"
          name="retentionAt"
          label={documentsCopy.digitalStamp.retentionAt}
          placeholder="۲۰۳۱-۰۶-۰۲"
          disabled={!applyEnabled}
        />
        <p className="text-xs text-text-soft">{documentsCopy.digitalStamp.retentionAtHelp}</p>
        <Textarea id="documentDigitalStampReason" name="reason" label={documentsCopy.digitalStamp.reason} disabled={!applyEnabled} />
        {applyDisabledReasonFa ? <p className="text-sm text-text-muted">{applyDisabledReasonFa}</p> : null}
        {applyState.messageFa ? (
          <p aria-live="polite" className={`text-sm ${applyState.status === "success" ? "text-emerald-700" : "text-danger"}`}>
            {applyState.messageFa}
          </p>
        ) : null}
        <ApplySubmitButton enabled={canChooseStamp} />
      </form>

      {appliedStamp ? (
        <form action={reverseAction} aria-label={documentsCopy.digitalStamp.reverseTitle} className="grid gap-3 border-t border-border pt-3">
          <input type="hidden" name="documentName" value={documentName} />
          <input type="hidden" name="stampId" value={appliedStamp.id} />
          <Textarea id="documentDigitalStampReverseReason" name="reason" label={documentsCopy.digitalStamp.reverseReason} disabled={!reverseEnabled} />
          {reverseDisabledReasonFa ? <p className="text-sm text-text-muted">{reverseDisabledReasonFa}</p> : null}
          {reverseState.messageFa ? (
            <p aria-live="polite" className={`text-sm ${reverseState.status === "success" ? "text-emerald-700" : "text-danger"}`}>
              {reverseState.messageFa}
            </p>
          ) : null}
          <ReverseSubmitButton enabled={reverseEnabled} />
        </form>
      ) : null}
    </div>
  );
}

function FieldRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-text-muted">{label}</span>
      <span className="font-medium text-text">{value}</span>
    </div>
  );
}

function ApplySubmitButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      variant={enabled ? "primary" : "secondary"}
      disabled={!enabled || status.pending}
      className="disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      <Stamp size={16} aria-hidden="true" />
      {status.pending ? documentsCopy.digitalStamp.pending : documentsCopy.digitalStamp.applySubmit}
    </Button>
  );
}

function ReverseSubmitButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      variant={enabled ? "danger" : "secondary"}
      disabled={!enabled || status.pending}
      className="disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      <Stamp size={16} aria-hidden="true" />
      {status.pending ? documentsCopy.digitalStamp.reversePending : documentsCopy.digitalStamp.reverseSubmit}
    </Button>
  );
}
