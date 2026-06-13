"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import { hasEditableDocumentMetadataFields, type DocumentDetail, type DocumentMetadataFieldName } from "@/domains/documents/model";
import {
  updateDocumentMetadataAction,
  type DocumentMetadataActionState,
} from "@/domains/documents/usecases/update-document-metadata-action";

type DocumentMetadataFormProps = {
  document: DocumentDetail["document"];
  enabled: boolean;
  disabledReasonFa?: string;
};

const initialState: DocumentMetadataActionState = { status: "idle" };
const categoryOptions = [
  { value: "contract", label: documentsCopy.category.contract },
  { value: "technical", label: documentsCopy.category.technical },
  { value: "financial", label: documentsCopy.category.financial },
  { value: "meeting", label: documentsCopy.category.meeting },
  { value: "correspondence", label: documentsCopy.category.correspondence },
  { value: "policy", label: documentsCopy.category.policy },
];

export function DocumentMetadataForm({ document, enabled, disabledReasonFa }: DocumentMetadataFormProps) {
  const [state, formAction] = useActionState(updateDocumentMetadataAction, initialState);
  const router = useRouter();
  const lastRefreshedStateRef = useRef<DocumentMetadataActionState | null>(null);
  const canSubmit = enabled && hasEditableDocumentMetadataFields(document.editableMetadataFields);

  useEffect(() => {
    if (state.status !== "success" || lastRefreshedStateRef.current === state) {
      return;
    }

    lastRefreshedStateRef.current = state;
    router.refresh();
  }, [router, state]);

  return (
    <form action={formAction} aria-label={documentsCopy.metadataEdit.manageA11y} className="grid gap-3">
      <input type="hidden" name="documentName" value={document.name} />
      <p className="text-xs text-text-soft">{documentsCopy.metadataEdit.limitsHelp}</p>
      <MetadataFieldShell document={document} enabled={enabled} field="title" hiddenValue={document.title}>
        <Input
          name="title"
          label={documentsCopy.metadataEdit.title}
          defaultValue={document.title}
          disabled={!isFieldEditable(document, enabled, "title")}
        />
      </MetadataFieldShell>
      <MetadataFieldShell document={document} enabled={enabled} field="category" hiddenValue={document.category}>
        <Select
          name="category"
          label={documentsCopy.table.category}
          defaultValue={document.category}
          options={categoryOptions}
          disabled={!isFieldEditable(document, enabled, "category")}
        />
      </MetadataFieldShell>
      <div className="grid gap-3 sm:grid-cols-2">
        <MetadataFieldShell document={document} enabled={enabled} field="owner" hiddenValue={document.owner}>
          <Input name="owner" label={documentsCopy.table.owner} defaultValue={document.owner} disabled={!isFieldEditable(document, enabled, "owner")} />
        </MetadataFieldShell>
        <MetadataFieldShell document={document} enabled={enabled} field="department" hiddenValue={document.department}>
          <Input
            name="department"
            label={documentsCopy.detail.department}
            defaultValue={document.department}
            disabled={!isFieldEditable(document, enabled, "department")}
          />
        </MetadataFieldShell>
        <MetadataFieldShell document={document} enabled={enabled} field="folder" hiddenValue={document.folder}>
          <Input name="folder" label={documentsCopy.detail.folder} defaultValue={document.folder} disabled={!isFieldEditable(document, enabled, "folder")} />
        </MetadataFieldShell>
        <MetadataFieldShell document={document} enabled={enabled} field="classification" hiddenValue={document.classification}>
          <Input
            name="classification"
            label={documentsCopy.detail.classification}
            defaultValue={document.classification}
            disabled={!isFieldEditable(document, enabled, "classification")}
          />
        </MetadataFieldShell>
        <MetadataFieldShell document={document} enabled={enabled} field="project" hiddenValue={document.project ?? ""}>
          <Input
            name="project"
            label={documentsCopy.detail.project}
            defaultValue={document.project ?? ""}
            disabled={!isFieldEditable(document, enabled, "project")}
          />
        </MetadataFieldShell>
        <MetadataFieldShell document={document} enabled={enabled} field="relatedRecord" hiddenValue={document.relatedRecord ?? ""}>
          <Input
            name="relatedRecord"
            label={documentsCopy.detail.relatedRecord}
            defaultValue={document.relatedRecord ?? ""}
            disabled={!isFieldEditable(document, enabled, "relatedRecord")}
          />
        </MetadataFieldShell>
      </div>
      <MetadataFieldShell document={document} enabled={enabled} field="tags" hiddenName="tagsText" hiddenValue={document.tags.join("، ")}>
        <Input
          name="tagsText"
          label="برچسب‌ها"
          defaultValue={document.tags.join("، ")}
          disabled={!isFieldEditable(document, enabled, "tags")}
          aria-describedby="document-tags-help"
        />
      </MetadataFieldShell>
      <p id="document-tags-help" className="text-xs text-text-soft">
        {documentsCopy.metadataEdit.tagsHelp}
      </p>
      <MetadataFieldShell document={document} enabled={enabled} field="description" hiddenValue={document.description}>
        <Textarea
          name="description"
          label={documentsCopy.metadataEdit.description}
          defaultValue={document.description}
          disabled={!isFieldEditable(document, enabled, "description")}
        />
      </MetadataFieldShell>
      <MetadataFieldShell document={document} enabled={enabled} field="impactNote" hiddenValue={document.impactNote ?? ""}>
        <Textarea
          name="impactNote"
          label={documentsCopy.detail.impactNote}
          defaultValue={document.impactNote ?? ""}
          disabled={!isFieldEditable(document, enabled, "impactNote")}
        />
      </MetadataFieldShell>
      {enabled && !canSubmit ? <p className="text-sm text-text-muted">{documentsCopy.metadataEdit.noEditableFields}</p> : null}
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

function MetadataFieldShell({
  children,
  document,
  enabled,
  field,
  hiddenName,
  hiddenValue,
}: {
  children: ReactNode;
  document: DocumentDetail["document"];
  enabled: boolean;
  field: DocumentMetadataFieldName;
  hiddenName?: string;
  hiddenValue: string;
}) {
  const isEditable = isFieldEditable(document, enabled, field);
  const isLocked = enabled && !isEditable;

  return (
    <div className="grid gap-1">
      {isLocked ? <input type="hidden" name={hiddenName ?? field} value={hiddenValue} /> : null}
      {children}
      {isLocked ? <p className="text-xs text-text-soft">{documentsCopy.metadataEdit.lockedField}</p> : null}
    </div>
  );
}

function isFieldEditable(document: DocumentDetail["document"], enabled: boolean, field: DocumentMetadataFieldName) {
  return enabled && document.editableMetadataFields[field];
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
      {status.pending ? documentsCopy.metadataEdit.pending : documentsCopy.metadataEdit.submit}
    </Button>
  );
}
