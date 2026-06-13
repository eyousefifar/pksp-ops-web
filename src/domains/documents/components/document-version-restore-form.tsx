"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentVersion } from "@/domains/documents/model";
import {
  restoreDocumentVersionAction,
  type DocumentVersionRestoreActionState,
} from "@/domains/documents/usecases/restore-document-version-action";

type DocumentVersionRestoreFormProps = {
  documentName: string;
  versions: DocumentVersion[];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentVersionRestoreActionState = { status: "idle" };

export function DocumentVersionRestoreForm({ documentName, versions, enabled, disabledReasonFa }: DocumentVersionRestoreFormProps) {
  const [state, formAction] = useActionState(restoreDocumentVersionAction, initialState);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const lastRefreshedStateRef = useRef<DocumentVersionRestoreActionState | null>(null);
  const restorableVersions = versions.filter((version) => !version.isCurrent);
  const canSubmit = enabled && restorableVersions.length > 0;
  const [selectedVersionId, setSelectedVersionId] = useState(restorableVersions[0]?.id ?? "");
  const selectedVersionLabel = restorableVersions.find((v) => v.id === selectedVersionId)?.version ?? "";

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    formRef.current?.reset();
    setSelectedVersionId(restorableVersions[0]?.id ?? "");
    router.refresh();
  }, [router, state, restorableVersions]);

  return (
    <form ref={formRef} action={formAction} aria-label={documentsCopy.versionRestore.title} className="grid gap-3">
      <input type="hidden" name="documentName" value={documentName} />
      <input type="hidden" name="versionLabel" value={selectedVersionLabel} />
      <p className="text-xs text-text-soft">{documentsCopy.versionRestore.policy}</p>
      <Select
        name="versionId"
        label={documentsCopy.versionRestore.targetVersion}
        value={selectedVersionId}
        onChange={(e) => setSelectedVersionId(e.target.value)}
        options={restorableVersions.map((version) => ({
          value: version.id,
          label: `${version.version} - ${version.fileName}`,
        }))}
        disabled={!canSubmit}
      />
      <Textarea name="reason" label={documentsCopy.versionRestore.reason} disabled={!canSubmit} />
      {restorableVersions.length === 0 ? <p className="text-sm text-text-muted">{documentsCopy.versionRestore.noPrevious}</p> : null}
      {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
      {state.messageFa ? (
        <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
          {state.messageFa}
        </p>
      ) : null}
      <SubmitButton enabled={canSubmit} />
    </form>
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
      {status.pending ? documentsCopy.versionRestore.pending : documentsCopy.versionRestore.submit}
    </Button>
  );
}
