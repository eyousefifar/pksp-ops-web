import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, Eye } from "lucide-react";
import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateDisplay } from "@/components/ui/date-display";
import { StateBlock } from "@/components/ui/state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Timeline } from "@/components/ui/timeline";
import { DocumentArchiveStateForm } from "@/domains/documents/components/document-archive-state-form";
import { DocumentCoeditingPanel } from "@/domains/documents/components/document-coediting-panel";
import { DocumentCommentsPanel } from "@/domains/documents/components/document-comments-panel";
import { DocumentDigitalStampPanel } from "@/domains/documents/components/document-digital-stamp-panel";
import { DocumentFinalStatusForm } from "@/domains/documents/components/document-final-status-form";
import { DocumentMetadataForm } from "@/domains/documents/components/document-metadata-form";
import { DocumentOcrPanel } from "@/domains/documents/components/document-ocr-panel";
import { DocumentRetentionDisposalForm } from "@/domains/documents/components/document-retention-disposal-form";
import { DocumentShareForm } from "@/domains/documents/components/document-share-form";
import { DocumentUploadForm } from "@/domains/documents/components/document-upload-form";
import { DocumentVersionRestoreForm } from "@/domains/documents/components/document-version-restore-form";
import { documentsCopy } from "@/domains/documents/copy";
import {
  isDocumentVersionDownloadAllowed,
  isDocumentVersionPreviewAllowed,
  type DocumentDetail,
  type DocumentFileScanStatus,
  type DocumentVersion,
  type DocumentWorkflowTransition,
  type PkspDocument,
} from "@/domains/documents/model";
import { getDocumentDetail } from "@/domains/documents/usecases/get-document-detail";
import { resolveModuleRouteState } from "@/domains/platform/route-access";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { formatJalaliDateTime } from "@/lib/jalali/format";

type DocumentsDetailScreenProps = {
  name: string;
};

export async function DocumentsDetailScreen({ name }: DocumentsDetailScreenProps) {
  const currentUser = await getCurrentUser();
  const frappeConfig = getFrappeRuntimeConfig();
  const routeState = resolveModuleRouteState({
    code: "DOC",
    currentUser,
    frappeConfig,
  });

  if (routeState.status === "login_required") {
    redirect(`/login?next=${encodeURIComponent(`/documents/${name}`)}`);
  }

  if (routeState.status === "forbidden") {
    return (
      <AppShell activeHref="/documents" currentUser={currentUser} moduleAccess={routeState.moduleAccess}>
        <div className="mx-auto grid max-w-[1440px] gap-6">
          <StateBlock
            title="شما به این مستند دسترسی ندارید."
            description="اگر این مستند برای نقش شما لازم است، درخواست دسترسی را از مدیر سامانه پیگیری کنید."
          />
        </div>
      </AppShell>
    );
  }

  const detail = await getDocumentDetail(name);

  return (
    <AppShell activeHref="/documents" currentUser={currentUser} moduleAccess={routeState.moduleAccess}>
      <div className="mx-auto grid max-w-[1440px] gap-6">
        {!detail ? <NotFoundState /> : <DocumentDetailView detail={detail} />}
      </div>
    </AppShell>
  );
}

function NotFoundState() {
  return (
    <>
      <BackLink />
      <StateBlock title={documentsCopy.detail.notFoundTitle} description={documentsCopy.detail.notFoundDescription} />
    </>
  );
}

function DocumentDetailView({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;

  return (
    <>
      <BackLink />
      <PageHeader detail={detail} />
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 gap-4">
          <SummaryPanel document={document} />
          <MetadataPanel document={document} />
          <MetadataEditPanel detail={detail} />
          <VersionsPanel document={document} />
          {shouldShowOcrPanel(detail) ? <OcrPanel detail={detail} /> : null}
          <VersionRestorePanel detail={detail} />
          <WorkflowHistoryPanel detail={detail} />
          {shouldShowCoeditingPanel(detail) ? <CoeditingPanel detail={detail} /> : null}
          <CommentsPanel detail={detail} />
          <ActivityPanel detail={detail} />
        </div>
        <aside className="grid content-start gap-4">
          <ActionsPanel detail={detail} />
          <SharePanel detail={detail} />
          <FinalStatusPanel detail={detail} />
          {shouldShowDigitalStampPanel(detail) ? <DigitalStampPanel detail={detail} /> : null}
          <RetentionPanel detail={detail} />
          <RetentionDisposalPanel detail={detail} />
        </aside>
      </section>
    </>
  );
}

function shouldShowOcrPanel(detail: DocumentDetail) {
  return detail.source === "erpnext";
}

function shouldShowCoeditingPanel(detail: DocumentDetail) {
  if (detail.source !== "erpnext") {
    return false;
  }

  return ["available", "active_session", "locked"].includes(detail.document.coEditing.status);
}

function shouldShowDigitalStampPanel(detail: DocumentDetail) {
  return detail.source === "erpnext";
}

function BackLink() {
  return (
    <Link href="/documents" className="text-sm font-medium text-text-muted hover:text-text">
      {documentsCopy.detail.backToList}
    </Link>
  );
}

function PageHeader({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;

  return (
    <section className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-text">{document.title}</h1>
        <p className="mt-1 text-sm text-text-muted">{document.name}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge tone={detail.source === "erpnext" ? "success" : "warning"}>{documentsCopy.source[detail.source]}</Badge>
        <FinalStatusBadge status={document.finalStatus} />
        <ArchiveStateBadge state={document.archiveState} />
      </div>
    </section>
  );
}

function SummaryPanel({ document }: { document: DocumentDetail["document"] }) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <div className="grid gap-3">
        <p className="text-sm text-text-muted">{document.description}</p>
        <div className="flex flex-wrap gap-1">
          <CategoryBadge category={document.category} />
          {document.tags.map((tag) => (
            <Badge key={tag} tone="neutral">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </section>
  );
}

function MetadataPanel({ document }: { document: DocumentDetail["document"] }) {
  const fields = [
    { label: documentsCopy.detail.folder, value: document.folder },
    { label: documentsCopy.detail.classification, value: document.classification },
    { label: documentsCopy.detail.department, value: document.department },
    { label: documentsCopy.detail.project, value: document.project ?? "بدون پروژه" },
    { label: documentsCopy.table.owner, value: document.owner },
    { label: documentsCopy.table.version, value: document.version },
    { label: documentsCopy.detail.fileType, value: document.fileType },
    { label: documentsCopy.detail.fileSize, value: document.fileSizeLabel },
    { label: documentsCopy.detail.relatedRecord, value: document.relatedRecord ?? "ثبت نشده" },
    { label: documentsCopy.detail.impactNote, value: document.impactNote ?? "ندارد" },
  ];

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.detail.metadata}</h2>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {fields.map((field) => (
          <div key={field.label} className="grid gap-1">
            <dt className="text-xs text-text-soft">{field.label}</dt>
            <dd className="text-sm font-medium text-text">{field.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function VersionsPanel({ document }: { document: DocumentDetail["document"] }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-base font-semibold text-text">{documentsCopy.detail.versions}</h2>
      {document.versions.length > 0 ? (
        <>
          <div className="grid gap-3 md:hidden">
            {document.versions.map((version) => (
              <VersionCard key={version.id} version={version} canDownload={document.canDownload} />
            ))}
          </div>
          <div className="hidden min-w-0 md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{documentsCopy.table.version}</TableHead>
                  <TableHead>فایل</TableHead>
                  <TableHead>{documentsCopy.detail.scanStatus}</TableHead>
                  <TableHead>ثبت کننده</TableHead>
                  <TableHead>زمان</TableHead>
                  <TableHead>عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {document.versions.map((version) => (
                  <VersionRow key={version.id} version={version} canDownload={document.canDownload} />
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      ) : (
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="text-sm font-semibold text-text">{documentsCopy.detail.noVersionsTitle}</div>
          <p className="mt-1 text-sm text-text-muted">{documentsCopy.detail.noVersionsDescription}</p>
        </div>
      )}
    </section>
  );
}

function VersionRestorePanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const restoreEnabled = detail.source === "erpnext" && document.canRestoreVersion;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.versionRestore.title}</h2>
      <DocumentVersionRestoreForm
        documentName={document.name}
        versions={document.versions}
        enabled={restoreEnabled}
        disabledReasonFa={restoreEnabled ? undefined : documentsCopy.versionRestore.disabled}
      />
    </section>
  );
}

function OcrPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const ocrEnabled = detail.source === "erpnext" && document.canRequestOcr;

  return (
    <section aria-labelledby="document-ocr-title" className="rounded-lg border border-border bg-surface p-4">
      <h2 id="document-ocr-title" className="mb-2 text-base font-semibold text-text">
        {documentsCopy.ocr.title}
      </h2>
      <p className="mb-4 text-sm leading-6 text-text-muted">{documentsCopy.ocr.hint}</p>
      <DocumentOcrPanel
        documentName={document.name}
        ocr={document.ocr}
        enabled={ocrEnabled}
        disabledReasonFa={ocrEnabled ? undefined : documentsCopy.ocr.backendUnavailable}
      />
    </section>
  );
}

function MetadataEditPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const editEnabled = detail.source === "erpnext" && document.canEditMetadata;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.detail.editMetadata}</h2>
      <DocumentMetadataForm
        key={metadataFormKey(document)}
        document={document}
        enabled={editEnabled}
        disabledReasonFa={editEnabled ? undefined : documentsCopy.detail.disabledMetadataEdit}
      />
    </section>
  );
}

function metadataFormKey(document: DocumentDetail["document"]) {
  return [
    document.name,
    document.title,
    document.category,
    document.owner,
    document.department,
    document.folder,
    document.classification,
    document.project ?? "",
    document.relatedRecord ?? "",
    document.tags.join(","),
    document.description,
    document.impactNote ?? "",
  ].join("|");
}

function VersionCard({ version, canDownload }: { version: DocumentVersion; canDownload: boolean }) {
  return (
    <div className="grid gap-3 rounded-lg border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-text">{version.fileName}</div>
          <div className="mt-1 text-xs text-text-muted">
            {version.fileType} · {version.fileSizeLabel}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {version.isCurrent ? <Badge tone="success">جاری</Badge> : null}
          <ScanStatusBadge status={version.scanStatus} />
          <span className="font-semibold text-text">{version.version}</span>
        </div>
      </div>
      <div className="grid gap-2 text-sm text-text-muted">
        <div className="flex justify-between gap-3">
          <span>ثبت کننده</span>
          <span className="text-text">{version.author}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>زمان</span>
          <span className="text-text">
            <DateDisplay value={version.uploadedAt} withTime />
          </span>
        </div>
        <div className="flex justify-between gap-3">
          <span>{documentsCopy.detail.scanStatus}</span>
          <ScanStatusBadge status={version.scanStatus} />
        </div>
        <div className="flex justify-between gap-3">
          <span>عملیات</span>
          <VersionActions version={version} canDownload={canDownload} compact />
        </div>
      </div>
    </div>
  );
}

function VersionRow({ version, canDownload }: { version: DocumentVersion; canDownload: boolean }) {
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          <span className="font-semibold">{version.version}</span>
          {version.isCurrent ? <Badge tone="success">جاری</Badge> : null}
        </div>
      </TableCell>
      <TableCell>
        <div className="font-medium">{version.fileName}</div>
        <div className="text-xs text-text-soft">
          {version.fileType} · {version.fileSizeLabel}
        </div>
      </TableCell>
      <TableCell>
        <ScanStatusBadge status={version.scanStatus} />
      </TableCell>
      <TableCell>{version.author}</TableCell>
      <TableCell>
        <DateDisplay value={version.uploadedAt} withTime />
      </TableCell>
      <TableCell className="min-w-[12rem] whitespace-normal">
        <VersionActions version={version} canDownload={canDownload} />
      </TableCell>
    </TableRow>
  );
}

function VersionActions({
  version,
  canDownload,
  compact = false,
}: {
  version: DocumentVersion;
  canDownload: boolean;
  compact?: boolean;
}) {
  const previewAllowed = isDocumentVersionPreviewAllowed(version, canDownload);
  const downloadAllowed = isDocumentVersionDownloadAllowed(version, canDownload);

  return (
    <div className={compact ? "grid justify-items-end gap-1" : "flex flex-wrap items-center gap-2"}>
      {previewAllowed && version.previewHref ? (
        <Button asChild size="sm">
          <Link href={version.previewHref} target="_blank" rel="noreferrer">
            <Eye size={14} aria-hidden="true" />
            {documentsCopy.detail.preview}
          </Link>
        </Button>
      ) : (
        <span className="text-xs text-text-soft">{previewUnavailableText(version, canDownload)}</span>
      )}
      {downloadAllowed && version.downloadHref ? (
        <Button asChild size="sm">
          <Link href={version.downloadHref}>
            <Download size={14} aria-hidden="true" />
            {documentsCopy.detail.download}
          </Link>
        </Button>
      ) : (
        <span className="text-xs text-text-soft">{downloadUnavailableText(version, canDownload)}</span>
      )}
    </div>
  );
}

function ScanStatusBadge({ status }: { status: DocumentFileScanStatus }) {
  const tone =
    status === "clean"
      ? "success"
      : status === "pending"
        ? "info"
        : status === "quarantined" || status === "failed"
          ? "danger"
          : "warning";

  return <Badge tone={tone}>{documentsCopy.scanStatus[status]}</Badge>;
}

function downloadUnavailableText(version: DocumentVersion, canDownload: boolean) {
  if (canDownload && version.downloadHref && version.scanStatus !== "clean") {
    return documentsCopy.detail.blockedByScan;
  }

  return documentsCopy.detail.unavailableDownload;
}

function previewUnavailableText(version: DocumentVersion, canDownload: boolean) {
  if (canDownload && version.previewHref && version.scanStatus !== "clean") {
    return documentsCopy.detail.blockedPreviewByScan;
  }

  if (canDownload && version.scanStatus === "clean" && !version.previewHref) {
    return documentsCopy.detail.unsupportedPreview;
  }

  return documentsCopy.detail.unavailablePreview;
}

function ActivityPanel({ detail }: { detail: DocumentDetail }) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.detail.activity}</h2>
      <Timeline
        items={detail.document.activity.map((item) => ({
          id: item.id,
          title: item.title,
          meta: `${item.actor} · ${formatJalaliDateTime(item.at)}`,
          description: item.description,
        }))}
      />
    </section>
  );
}

function WorkflowHistoryPanel({ detail }: { detail: DocumentDetail }) {
  const workflowHistory = detail.document.workflowHistory;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.workflowHistory.title}</h2>
      {workflowHistory.length > 0 ? (
        <Timeline
          items={workflowHistory.map((item) => ({
            id: item.id,
            title: buildWorkflowTransitionTitle(item),
            meta: `${item.actor} · ${formatJalaliDateTime(item.at)}`,
            description: `${documentsCopy.workflowHistory.reason}: ${item.reason}`,
          }))}
        />
      ) : (
        <p className="text-sm text-text-muted">{documentsCopy.workflowHistory.empty}</p>
      )}
    </section>
  );
}

function CoeditingPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-2 text-base font-semibold text-text">{documentsCopy.coEditing.title}</h2>
      <p className="mb-4 text-sm leading-6 text-text-muted">{documentsCopy.coEditing.hint}</p>
      <DocumentCoeditingPanel
        coEditing={document.coEditing}
        source={detail.source}
      />
    </section>
  );
}

function CommentsPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const commentEnabled = detail.source === "erpnext" && document.canCommentDocument;
  const resolveEnabled = detail.source === "erpnext" && document.canResolveDocumentComment;

  return (
    <section aria-labelledby="document-comments-title" className="rounded-lg border border-border bg-surface p-4">
      <h2 id="document-comments-title" className="mb-4 text-base font-semibold text-text">{documentsCopy.comments.title}</h2>
      <DocumentCommentsPanel
        documentName={document.name}
        comments={document.comments}
        enabled={commentEnabled}
        resolveEnabled={resolveEnabled}
        disabledReasonFa={commentEnabled ? undefined : documentsCopy.comments.disabled}
        resolveDisabledReasonFa={resolveEnabled ? undefined : documentsCopy.comments.resolveDisabled}
      />
    </section>
  );
}

function buildWorkflowTransitionTitle(item: DocumentWorkflowTransition) {
  const toStatus = documentsCopy.finalStatus[item.toStatus];

  if (!item.fromStatus) {
    return documentsCopy.workflowHistory.initial.replace("{status}", toStatus);
  }

  return documentsCopy.workflowHistory.transition
    .replace("{from}", documentsCopy.finalStatus[item.fromStatus])
    .replace("{to}", toStatus);
}

function ActionsPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const uploadEnabled = detail.source === "erpnext" && document.canUploadVersion;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.detail.upload}</h2>
      <DocumentUploadForm
        documentName={document.name}
        enabled={uploadEnabled}
        isFirstVersion={document.versions.length === 0}
        disabledReasonFa={uploadEnabled ? undefined : documentsCopy.detail.disabledUpload}
      />
    </section>
  );
}

function SharePanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const shareEnabled = detail.source === "erpnext" && document.canShareDocument;
  const revokeEnabled = detail.source === "erpnext" && document.canRevokeDocumentShare;

  return (
    <section aria-labelledby="document-share-title" className="rounded-lg border border-border bg-surface p-4">
      <h2 id="document-share-title" className="mb-4 text-base font-semibold text-text">{documentsCopy.share.title}</h2>
      <DocumentShareForm
        documentName={document.name}
        shares={document.shares}
        enabled={shareEnabled}
        revokeEnabled={revokeEnabled}
        disabledReasonFa={shareEnabled ? undefined : documentsCopy.share.disabled}
        revokeDisabledReasonFa={revokeEnabled ? undefined : documentsCopy.share.revokeDisabled}
      />
    </section>
  );
}

function RetentionPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const archiveControlEnabled = detail.source === "erpnext" && document.canChangeArchiveState;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.archiveControl.title}</h2>
      <div className="grid gap-3 text-sm">
        <FieldRow label={documentsCopy.table.archiveState} value={<ArchiveStateBadge state={document.archiveState} />} />
        <FieldRow
          label={documentsCopy.detail.retentionAt}
          value={document.retentionAt ? <DateDisplay value={document.retentionAt} /> : "بدون تاریخ نگهداری"}
        />
        <FieldRow label="ویرایش فراداده" value={document.canEditMetadata ? "مجاز" : "غیرفعال"} />
      </div>
      <div className="mt-4 border-t border-border pt-4">
        <DocumentArchiveStateForm
          key={archiveStateFormKey(document)}
          document={document}
          enabled={archiveControlEnabled}
          disabledReasonFa={archiveControlEnabled ? undefined : documentsCopy.archiveControl.disabled}
        />
      </div>
    </section>
  );
}

function RetentionDisposalPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const disposalEnabled = detail.source === "erpnext" && document.canRequestRetentionDisposal && document.archiveState === "inactive";
  const disabledReasonFa = document.archiveState === "legal_hold"
    ? documentsCopy.retentionDisposal.legalHoldBlocked
    : document.archiveState !== "inactive"
      ? documentsCopy.retentionDisposal.inactiveOnlyBlocked
      : documentsCopy.retentionDisposal.disabled;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.retentionDisposal.title}</h2>
      <DocumentRetentionDisposalForm
        document={document}
        enabled={disposalEnabled}
        disabledReasonFa={disposalEnabled ? undefined : disabledReasonFa}
      />
    </section>
  );
}

function FinalStatusPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const finalStatusControlEnabled = detail.source === "erpnext" && document.canChangeFinalStatus;

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="mb-4 text-base font-semibold text-text">{documentsCopy.finalStatusControl.title}</h2>
      <div className="grid gap-3 text-sm">
        <FieldRow label={documentsCopy.table.finalStatus} value={<FinalStatusBadge status={document.finalStatus} />} />
        <FieldRow label="مجوز workflow" value={document.canChangeFinalStatus ? "مجاز" : "غیرفعال"} />
      </div>
      <div className="mt-4 border-t border-border pt-4">
        <DocumentFinalStatusForm
          key={finalStatusFormKey(document)}
          document={document}
          enabled={finalStatusControlEnabled}
          disabledReasonFa={finalStatusControlEnabled ? undefined : documentsCopy.finalStatusControl.disabled}
        />
      </div>
    </section>
  );
}

function DigitalStampPanel({ detail }: { detail: DocumentDetail }) {
  const document = detail.document;
  const applyEnabled = detail.source === "erpnext" && document.canApplyDigitalStamp;
  const reverseEnabled = detail.source === "erpnext" && document.canReverseDigitalStamp && Boolean(document.appliedDigitalStamp?.reversible);

  return (
    <section aria-labelledby="document-digital-stamp-title" className="rounded-lg border border-border bg-surface p-4">
      <h2 id="document-digital-stamp-title" className="mb-2 text-base font-semibold text-text">
        {documentsCopy.digitalStamp.title}
      </h2>
      <p className="mb-4 text-sm leading-6 text-text-muted">{documentsCopy.digitalStamp.hint}</p>
      <DocumentDigitalStampPanel
        documentName={document.name}
        stamps={document.digitalStamps}
        appliedStamp={document.appliedDigitalStamp}
        applyEnabled={applyEnabled}
        reverseEnabled={reverseEnabled}
        applyDisabledReasonFa={applyEnabled ? undefined : documentsCopy.digitalStamp.backendUnavailable}
        reverseDisabledReasonFa={reverseEnabled ? undefined : documentsCopy.digitalStamp.backendUnavailable}
      />
    </section>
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

function archiveStateFormKey(document: DocumentDetail["document"]) {
  return [document.name, document.archiveState, document.retentionAt ?? ""].join("|");
}

function finalStatusFormKey(document: DocumentDetail["document"]) {
  return [document.name, document.finalStatus].join("|");
}

function CategoryBadge({ category }: { category: PkspDocument["category"] }) {
  const tone = category === "financial" || category === "contract" ? "warning" : category === "technical" ? "info" : "neutral";

  return <Badge tone={tone}>{documentsCopy.category[category]}</Badge>;
}

function FinalStatusBadge({ status }: { status: PkspDocument["finalStatus"] }) {
  const tone = status === "final" ? "success" : status === "in_review" ? "info" : status === "obsolete" ? "warning" : "neutral";

  return <Badge tone={tone}>{documentsCopy.finalStatus[status]}</Badge>;
}

function ArchiveStateBadge({ state }: { state: PkspDocument["archiveState"] }) {
  const tone = state === "active" ? "success" : state === "legal_hold" ? "warning" : state === "semi_active" ? "info" : "neutral";

  return <Badge tone={tone}>{documentsCopy.archiveState[state]}</Badge>;
}
