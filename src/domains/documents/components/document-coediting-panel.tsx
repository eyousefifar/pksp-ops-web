import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateDisplay } from "@/components/ui/date-display";
import { documentsCopy } from "@/domains/documents/copy";
import type { DocumentCoEditing, DocumentCoEditingStatus, DocumentDetail } from "@/domains/documents/model";

type DocumentCoeditingPanelProps = {
  coEditing: DocumentCoEditing;
  source: DocumentDetail["source"];
};

export function DocumentCoeditingPanel({ coEditing, source }: DocumentCoeditingPanelProps) {
  const isFixture = source === "fixture";
  const showLaunchLink = !isFixture && coEditing.launchHref && (coEditing.status === "available" || coEditing.status === "active_session");

  return (
    <div aria-label={documentsCopy.coEditing.title} role="group" className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <CoeditingField label={documentsCopy.coEditing.status} value={<CoeditingStatusBadge status={coEditing.status} />} />
        <CoeditingField label={documentsCopy.coEditing.provider} value={coEditing.provider ?? documentsCopy.coEditing.noProvider} />
        <CoeditingField label={documentsCopy.coEditing.sessionId} value={coEditing.sessionId ?? documentsCopy.coEditing.noSession} />
        <CoeditingField
          label={documentsCopy.coEditing.activeEditors}
          value={coEditing.activeEditors.length > 0 ? coEditing.activeEditors.map((editor) => editor.name).join("، ") : documentsCopy.coEditing.noActiveEditors}
        />
        {coEditing.lockedBy ? (
          <>
            <CoeditingField label={documentsCopy.coEditing.lockedBy} value={coEditing.lockedBy} />
            <CoeditingField
              label={documentsCopy.coEditing.lockedAt}
              value={coEditing.lockedAt ? <DateDisplay value={coEditing.lockedAt} withTime /> : "—"}
            />
          </>
        ) : null}
        {coEditing.message ? (
          <div className="sm:col-span-2 grid gap-1">
            <div className="text-xs text-text-soft">{documentsCopy.coEditing.message}</div>
            <div className="text-sm font-medium text-text">{coEditing.message}</div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-2 rounded-md border border-border bg-surface-subtle p-3">
        <p className="text-sm leading-6 text-text-muted">{statusExplanation(coEditing.status)}</p>
        {isFixture ? (
          <p className="text-xs leading-5 text-text-soft">{documentsCopy.coEditing.fixtureDisabled}</p>
        ) : (
          <p className="text-xs leading-5 text-text-soft">{documentsCopy.coEditing.fallbackExplanation}</p>
        )}
      </div>

      {showLaunchLink ? (
        <Button asChild size="sm" variant="secondary" className="justify-self-start">
          <a
            href={coEditing.launchHref ?? undefined}
            aria-label={documentsCopy.coEditing.launchA11y}
            target="_blank"
            rel="noopener noreferrer"
          >
            {documentsCopy.coEditing.launchHref}
          </a>
        </Button>
      ) : null}
    </div>
  );
}

function CoeditingField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-1">
      <div className="text-xs text-text-soft">{label}</div>
      <div className="text-sm font-medium text-text">{value}</div>
    </div>
  );
}

function CoeditingStatusBadge({ status }: { status: DocumentCoEditingStatus }) {
  const tone =
    status === "active_session"
      ? "success"
      : status === "available"
        ? "info"
        : status === "locked"
          ? "warning"
          : status === "unsupported_file" || status === "not_configured"
            ? "neutral"
            : "neutral";

  return <Badge tone={tone}>{statusLabel(status)}</Badge>;
}

function statusLabel(status: DocumentCoEditingStatus): string {
  switch (status) {
    case "versioned_upload":
      return documentsCopy.coEditing.versionedUploadLabel;
    case "not_configured":
      return documentsCopy.coEditing.notConfiguredLabel;
    case "available":
      return documentsCopy.coEditing.availableLabel;
    case "active_session":
      return documentsCopy.coEditing.activeSessionLabel;
    case "locked":
      return documentsCopy.coEditing.lockedLabel;
    case "unsupported_file":
      return documentsCopy.coEditing.unsupportedFileLabel;
  }
}

function statusExplanation(status: DocumentCoEditingStatus): string {
  switch (status) {
    case "versioned_upload":
      return documentsCopy.coEditing.versionedUpload;
    case "not_configured":
      return documentsCopy.coEditing.notConfigured;
    case "available":
      return documentsCopy.coEditing.available;
    case "active_session":
      return documentsCopy.coEditing.activeSession;
    case "locked":
      return documentsCopy.coEditing.locked;
    case "unsupported_file":
      return documentsCopy.coEditing.unsupportedFile;
  }
}
