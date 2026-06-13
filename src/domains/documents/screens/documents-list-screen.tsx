import Link from "next/link";
import { redirect } from "next/navigation";
import { Archive, Download, FilePlus, Files, FolderOpen, Layers, ListFilter, Search, Tags } from "lucide-react";
import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StateBlock } from "@/components/ui/state";
import { DocumentBatchUploadForm } from "@/domains/documents/components/document-batch-upload-form";
import { DocumentClassificationManagement } from "@/domains/documents/components/document-classification-management";
import { DocumentCustomViewManagement } from "@/domains/documents/components/document-custom-view-management";
import { DocumentFolderManagement } from "@/domains/documents/components/document-folder-management";
import { DocumentFormTemplateManagement } from "@/domains/documents/components/document-form-template-management";
import { DocumentsSelectableList } from "@/domains/documents/components/documents-selectable-list";
import { documentsCopy } from "@/domains/documents/copy";
import { documentExportFilename } from "@/domains/documents/export-filenames";
import type { DocumentsList, RawDocumentsListFilters } from "@/domains/documents/model";
import { getDocumentsList } from "@/domains/documents/usecases/get-documents-list";
import { resolveModuleRouteState } from "@/domains/platform/route-access";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFrappeRuntimeConfig } from "@/lib/env/server";
import { cn } from "@/lib/utils";

type DocumentsListScreenProps = {
  filters?: RawDocumentsListFilters;
};

const categoryOptions = [
  { value: "", label: documentsCopy.filters.all },
  { value: "contract", label: documentsCopy.category.contract },
  { value: "technical", label: documentsCopy.category.technical },
  { value: "financial", label: documentsCopy.category.financial },
  { value: "meeting", label: documentsCopy.category.meeting },
  { value: "correspondence", label: documentsCopy.category.correspondence },
  { value: "policy", label: documentsCopy.category.policy },
];

const archiveStateOptions = [
  { value: "", label: documentsCopy.filters.all },
  { value: "active", label: documentsCopy.archiveState.active },
  { value: "semi_active", label: documentsCopy.archiveState.semi_active },
  { value: "inactive", label: documentsCopy.archiveState.inactive },
  { value: "legal_hold", label: documentsCopy.archiveState.legal_hold },
];

const pageFrameClassName = "mx-auto grid w-full min-w-0 max-w-[1440px] gap-6 [&>*]:min-w-0";

export async function DocumentsListScreen({ filters = {} }: DocumentsListScreenProps) {
  const currentUser = await getCurrentUser();
  const routeState = resolveModuleRouteState({
    code: "DOC",
    currentUser,
    frappeConfig: getFrappeRuntimeConfig(),
  });

  if (routeState.status === "login_required") {
    redirect(`/login?next=${encodeURIComponent(routeState.nextPath)}`);
  }

  if (routeState.status === "forbidden") {
    return (
      <AppShell activeHref="/documents" currentUser={currentUser} moduleAccess={routeState.moduleAccess}>
        <div className={pageFrameClassName}>
          <PageHeader source="fixture" />
          <StateBlock
            title="شما به کتابخانه مستندات دسترسی ندارید."
            description="اگر این بخش برای نقش شما لازم است، درخواست دسترسی را از مدیر سامانه پیگیری کنید."
          />
        </div>
      </AppShell>
    );
  }

  const list = await getDocumentsList(filters);
  const isErpnextSource = list.source === "erpnext";
  const canManageCustomViews = list.source === "erpnext" && list.canManageCustomViews;
  const canManageFormTemplates = list.source === "erpnext" && list.canManageFormTemplates;
  const canManageClassifications = list.source === "erpnext" && list.canManageClassifications;
  const canManageFolders = list.source === "erpnext" && list.canManageFolders;

  return (
    <AppShell activeHref="/documents" currentUser={currentUser} moduleAccess={routeState.moduleAccess}>
      <div className={pageFrameClassName}>
        <PageHeader source={list.source} />
        <DocumentMetrics list={list} />
        <DocumentBatchUploadForm
          enabled={list.source === "erpnext" && list.canBatchUpload}
          disabledReasonFa={list.source === "erpnext" && list.canBatchUpload ? undefined : documentsCopy.batchUpload.disabled}
        />
        <DocumentCustomViewsPanel list={list} />
        {isErpnextSource ? (
          <DocumentCustomViewManagement
            customViews={list.customViews}
            filters={list.filters}
            enabled={canManageCustomViews}
            disabledReasonFa={canManageCustomViews ? undefined : documentsCopy.views.backendUnavailable}
          />
        ) : null}
        {isErpnextSource ? (
          <DocumentFormTemplateManagement
            templates={list.formTemplates}
            enabled={canManageFormTemplates}
            disabledReasonFa={canManageFormTemplates ? undefined : documentsCopy.formTemplates.backendUnavailable}
          />
        ) : null}
        <DocumentLibraryPanel list={list} />
        <DocumentTagsPanel list={list} />
        <DocumentClassificationsPanel list={list} />
        {isErpnextSource ? (
          <DocumentClassificationManagement
            classifications={list.classifications}
            enabled={canManageClassifications}
            disabledReasonFa={canManageClassifications ? undefined : documentsCopy.classifications.backendUnavailable}
          />
        ) : null}
        {isErpnextSource ? (
          <DocumentFolderManagement
            folders={list.folders}
            enabled={canManageFolders}
            disabledReasonFa={canManageFolders ? undefined : documentsCopy.library.backendUnavailable}
          />
        ) : null}
        <FilterBar filters={list.filters} source={list.source} />
        {list.documents.length > 0 ? (
          <DocumentsSelectableList documents={list.documents} source={list.source} filters={list.filters} />
        ) : (
          <StateBlock {...documentsCopy.empty} />
        )}
      </div>
    </AppShell>
  );
}

function PageHeader({ source }: { source: "erpnext" | "fixture" }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-text">{documentsCopy.title}</h1>
        <p className="mt-1 text-sm text-text-muted">{documentsCopy.subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={source === "erpnext" ? "success" : "warning"}>{documentsCopy.source[source]}</Badge>
        <Button asChild variant="primary">
          <Link href="/documents/new">
            <FilePlus size={16} aria-hidden="true" />
            {documentsCopy.create.action}
          </Link>
        </Button>
      </div>
    </section>
  );
}

function DocumentCustomViewsPanel({ list }: { list: DocumentsList }) {
  const activeView = list.filters.view;

  return (
    <section aria-labelledby="documents-views-title" className="grid gap-3 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="documents-views-title" className="text-sm font-semibold text-text">
            {documentsCopy.views.title}
          </h2>
          <p className="mt-1 text-xs text-text-soft">{documentsCopy.views.hint}</p>
        </div>
        <Link
          aria-current={!activeView ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
            activeView
              ? "border-border bg-surface-subtle text-text-muted hover:border-border-strong hover:text-text"
              : "border-amber-600/20 bg-amber-50 text-amber-800",
          )}
          href={buildDocumentsViewHref(null)}
        >
          <ListFilter size={16} aria-hidden="true" />
          {documentsCopy.views.all}
        </Link>
      </div>
      {list.customViews.length > 0 ? (
        <div className="grid gap-2 md:grid-cols-3">
          {list.customViews.map((view) => {
            const isActive = activeView === view.id;

            return (
              <Link
                key={view.id}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "grid min-h-[4.75rem] min-w-0 gap-1 rounded-md border px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "border-amber-600/20 bg-amber-50 text-amber-800"
                    : "border-border bg-surface-subtle text-text hover:border-border-strong",
                )}
                href={buildDocumentsViewHref(view.id)}
              >
                <span className="flex min-w-0 items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <ListFilter size={16} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{view.label}</span>
                  </span>
                  <span className="shrink-0 text-xs text-text-soft">{formatViewCount(view.documentCount)}</span>
                </span>
                {view.description ? <span className="line-clamp-2 text-xs leading-5 text-text-soft">{view.description}</span> : null}
                {isActive ? <span className="sr-only">{documentsCopy.views.active}</span> : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-text-muted">{documentsCopy.views.empty}</p>
      )}
    </section>
  );
}

function DocumentLibraryPanel({ list }: { list: DocumentsList }) {
  const activeFolder = list.filters.folder;
  const totalCount = list.folders.reduce((sum, folder) => sum + folder.documentCount, 0);

  return (
    <section aria-labelledby="documents-library-title" className="grid gap-3 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="documents-library-title" className="text-sm font-semibold text-text">
            {documentsCopy.library.title}
          </h2>
          <p className="mt-1 text-xs text-text-soft">{documentsCopy.library.hint}</p>
        </div>
        <Link
          aria-current={!activeFolder ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
            activeFolder
              ? "border-border bg-surface-subtle text-text-muted hover:border-border-strong hover:text-text"
              : "border-emerald-600/20 bg-emerald-50 text-emerald-700",
          )}
          href={buildDocumentsFolderHref(list.filters, null)}
        >
          <Files size={16} aria-hidden="true" />
          {documentsCopy.library.all}
          <span className="text-xs">{formatLibraryCount(totalCount)}</span>
        </Link>
      </div>
      {list.folders.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {list.folders.map((folder) => {
            const isActive = activeFolder === folder.path;

            return (
              <Link
                key={folder.path}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-12 min-w-0 items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "border-emerald-600/20 bg-emerald-50 text-emerald-700"
                    : "border-border bg-surface-subtle text-text hover:border-border-strong",
                )}
                href={buildDocumentsFolderHref(list.filters, folder.path)}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <FolderOpen size={16} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{folder.path}</span>
                </span>
                <span className="shrink-0 text-xs text-text-soft">{formatLibraryCount(folder.documentCount)}</span>
                {isActive ? <span className="sr-only">{documentsCopy.library.active}</span> : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-text-muted">{documentsCopy.library.empty}</p>
      )}
    </section>
  );
}

function DocumentTagsPanel({ list }: { list: DocumentsList }) {
  const activeTag = list.filters.tag;
  const totalCount = list.tags.reduce((sum, tag) => sum + tag.documentCount, 0);

  return (
    <section aria-labelledby="documents-tags-title" className="grid gap-3 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="documents-tags-title" className="text-sm font-semibold text-text">
            {documentsCopy.tags.title}
          </h2>
          <p className="mt-1 text-xs text-text-soft">{documentsCopy.tags.hint}</p>
        </div>
        <Link
          aria-current={!activeTag ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
            activeTag
              ? "border-border bg-surface-subtle text-text-muted hover:border-border-strong hover:text-text"
              : "border-blue-600/20 bg-blue-50 text-blue-700",
          )}
          href={buildDocumentsTagHref(list.filters, null)}
        >
          <Tags size={16} aria-hidden="true" />
          {documentsCopy.tags.all}
          <span className="text-xs">{formatTagCount(totalCount)}</span>
        </Link>
      </div>
      {list.tags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {list.tags.map((tag) => {
            const isActive = activeTag === tag.label;

            return (
              <Link
                key={tag.label}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 max-w-full items-center gap-2 rounded-md border px-3 text-sm transition-colors",
                  isActive
                    ? "border-blue-600/20 bg-blue-50 text-blue-700"
                    : "border-border bg-surface-subtle text-text hover:border-border-strong",
                )}
                href={buildDocumentsTagHref(list.filters, tag.label)}
              >
                <span className="truncate">{tag.label}</span>
                <span className="shrink-0 text-xs text-text-soft">{formatTagCount(tag.documentCount)}</span>
                {isActive ? <span className="sr-only">{documentsCopy.tags.active}</span> : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-text-muted">{documentsCopy.tags.empty}</p>
      )}
    </section>
  );
}

function DocumentClassificationsPanel({ list }: { list: DocumentsList }) {
  const activeClassification = list.filters.classification;
  const totalCount = list.classifications.reduce((sum, classification) => sum + classification.documentCount, 0);

  return (
    <section aria-labelledby="documents-classifications-title" className="grid gap-3 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="documents-classifications-title" className="text-sm font-semibold text-text">
            {documentsCopy.classifications.title}
          </h2>
          <p className="mt-1 text-xs text-text-soft">{documentsCopy.classifications.hint}</p>
        </div>
        <Link
          aria-current={!activeClassification ? "page" : undefined}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
            activeClassification
              ? "border-border bg-surface-subtle text-text-muted hover:border-border-strong hover:text-text"
              : "border-violet-600/20 bg-violet-50 text-violet-700",
          )}
          href={buildDocumentsClassificationHref(list.filters, null)}
        >
          <Layers size={16} aria-hidden="true" />
          {documentsCopy.classifications.all}
          <span className="text-xs">{formatClassificationCount(totalCount)}</span>
        </Link>
      </div>
      {list.classifications.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {list.classifications.map((classification) => {
            const isActive = activeClassification === classification.label;

            return (
              <Link
                key={classification.id}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "grid min-h-14 min-w-0 gap-1 rounded-md border px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "border-violet-600/20 bg-violet-50 text-violet-700"
                    : "border-border bg-surface-subtle text-text hover:border-border-strong",
                )}
                href={buildDocumentsClassificationHref(list.filters, classification.label)}
              >
                <span className="flex min-w-0 items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <Layers size={16} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{classification.label}</span>
                  </span>
                  <span className="shrink-0 text-xs text-text-soft">{formatClassificationCount(classification.documentCount)}</span>
                </span>
                <span className="text-xs text-text-soft">{documentsCopy.classificationScheme[classification.scheme]}</span>
                {isActive ? <span className="sr-only">{documentsCopy.classifications.active}</span> : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-text-muted">{documentsCopy.classifications.empty}</p>
      )}
    </section>
  );
}

function DocumentMetrics({ list }: { list: DocumentsList }) {
  const metrics = [
    { label: documentsCopy.metrics.total, value: list.documents.length },
    { label: documentsCopy.metrics.final, value: list.documents.filter((document) => document.finalStatus === "final").length },
    { label: documentsCopy.metrics.active, value: list.documents.filter((document) => document.archiveState === "active").length },
    { label: documentsCopy.metrics.legalHold, value: list.documents.filter((document) => document.archiveState === "legal_hold").length },
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <div key={metric.label} className="rounded-lg border border-border bg-surface p-4">
          <div className="text-sm text-text-muted">{metric.label}</div>
          <div className="mt-2 text-2xl font-bold text-text">{new Intl.NumberFormat("fa-IR").format(metric.value)}</div>
        </div>
      ))}
    </section>
  );
}

function FilterBar({ filters, source }: { filters: DocumentsList["filters"]; source: DocumentsList["source"] }) {
  const csvExportHref = buildDocumentsExportHref(filters, "csv");
  const packageExportHref = buildDocumentsExportHref(filters, "package");

  return (
    <section className="grid gap-3 border-t border-border pt-4">
      <form
        aria-label="فیلترهای مستندات"
        className="grid min-w-0 gap-3 md:grid-cols-2 lg:grid-cols-[minmax(18rem,1fr)_11rem_11rem_11rem] [&>*]:min-w-0"
      >
        {filters.view ? <input type="hidden" name="view" value={filters.view} /> : null}
        {filters.sortBy ? <input type="hidden" name="sortBy" value={filters.sortBy} /> : null}
        {filters.sortDir ? <input type="hidden" name="sortDir" value={filters.sortDir} /> : null}
        <Input name="query" label={documentsCopy.filters.query} defaultValue={filters.query ?? ""} />
        <Select name="category" label={documentsCopy.filters.category} defaultValue={filters.category ?? ""} options={categoryOptions} />
        <Select
          name="archiveState"
          label={documentsCopy.filters.archiveState}
          defaultValue={filters.archiveState ?? ""}
          options={archiveStateOptions}
        />
        <Input name="owner" label={documentsCopy.filters.owner} defaultValue={filters.owner ?? ""} />
        <Input name="folder" label={documentsCopy.filters.folder} defaultValue={filters.folder ?? ""} />
        <Input name="tag" label={documentsCopy.filters.tag} defaultValue={filters.tag ?? ""} />
        <Input name="classification" label={documentsCopy.filters.classification} defaultValue={filters.classification ?? ""} />
        <Input
          name="retentionFrom"
          label={documentsCopy.filters.retentionFrom}
          defaultValue={toPersianDateFilter(filters.retentionFrom)}
          placeholder="۲۰۳۱-۰۶-۰۲"
          aria-describedby="documents-retention-filter-help"
        />
        <Input
          name="retentionTo"
          label={documentsCopy.filters.retentionTo}
          defaultValue={toPersianDateFilter(filters.retentionTo)}
          placeholder="۲۰۳۱-۰۶-۰۲"
          aria-describedby="documents-retention-filter-help"
        />
        <Button className="self-end" type="submit">
          <Search size={16} aria-hidden="true" />
          {documentsCopy.filters.apply}
        </Button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3">
        <div>
          <div className="text-sm font-semibold text-text">{documentsCopy.export.title}</div>
          <div id="documents-retention-filter-help" className="mt-1 text-xs text-text-soft">
            {documentsCopy.filters.dateHelp}
          </div>
        </div>
        {source === "erpnext" ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="primary">
              <Link href={csvExportHref} download={documentExportFilename("csv")}>
                <Download size={16} aria-hidden="true" />
                {documentsCopy.export.action}
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href={packageExportHref} download={documentExportFilename("package")}>
                <Archive size={16} aria-hidden="true" />
                {documentsCopy.export.packageAction}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-text-soft">{documentsCopy.export.disabled}</p>
            <Button type="button" disabled>
              <Download size={16} aria-hidden="true" />
              {documentsCopy.export.action}
            </Button>
            <Button type="button" variant="secondary" disabled>
              <Archive size={16} aria-hidden="true" />
              {documentsCopy.export.packageAction}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

function buildDocumentsViewHref(viewId: string | null) {
  if (!viewId) {
    return "/documents";
  }

  const params = new URLSearchParams();
  params.set("view", viewId);

  return `/documents?${params.toString()}`;
}

function buildDocumentsTagHref(filters: DocumentsList["filters"], tagLabel: string | null) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value && key !== "tag") {
      params.set(key, value);
    }
  }

  if (tagLabel) {
    params.set("tag", tagLabel);
  }

  const query = params.toString();
  return query ? `/documents?${query}` : "/documents";
}

function buildDocumentsClassificationHref(filters: DocumentsList["filters"], classificationLabel: string | null) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value && key !== "classification") {
      params.set(key, value);
    }
  }

  if (classificationLabel) {
    params.set("classification", classificationLabel);
  }

  const query = params.toString();
  return query ? `/documents?${query}` : "/documents";
}

function buildDocumentsFolderHref(filters: DocumentsList["filters"], folderPath: string | null) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value && key !== "folder") {
      params.set(key, value);
    }
  }

  if (folderPath) {
    params.set("folder", folderPath);
  }

  const query = params.toString();
  return query ? `/documents?${query}` : "/documents";
}

function buildDocumentsExportHref(filters: DocumentsList["filters"], format: "csv" | "package") {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      params.set(key, value);
    }
  }

  if (format !== "csv") {
    params.set("format", format);
  }

  const query = params.toString();
  return query ? `/api/documents/export?${query}` : "/api/documents/export";
}

function formatLibraryCount(count: number) {
  return documentsCopy.library.count.replace("{count}", new Intl.NumberFormat("fa-IR").format(count));
}

function formatTagCount(count: number) {
  return documentsCopy.tags.count.replace("{count}", new Intl.NumberFormat("fa-IR").format(count));
}

function formatClassificationCount(count: number) {
  return documentsCopy.classifications.count.replace("{count}", new Intl.NumberFormat("fa-IR").format(count));
}

function formatViewCount(count: number) {
  return documentsCopy.views.count.replace("{count}", new Intl.NumberFormat("fa-IR").format(count));
}

function toPersianDateFilter(value: string | undefined) {
  return value?.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit) ?? "";
}
