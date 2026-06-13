"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Archive, ArrowDown, ArrowUp, ArrowUpDown, Download, Tags } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateDisplay } from "@/components/ui/date-display";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { documentsCopy } from "@/domains/documents/copy";
import { documentExportFilename } from "@/domains/documents/export-filenames";
import {
  resolveDocumentsSelectionCapabilities,
  type DocumentSortField,
  type DocumentsList,
  type DocumentsSelectionCapabilities,
  type PkspDocument,
} from "@/domains/documents/model";
import {
  updateDocumentsArchiveStateAction,
  type DocumentsArchiveStateActionState,
} from "@/domains/documents/usecases/update-documents-archive-state-action";
import { updateDocumentsTagsAction, type DocumentsTagsActionState } from "@/domains/documents/usecases/update-documents-tags-action";

type DocumentsSelectableListProps = {
  documents: PkspDocument[];
  source: DocumentsList["source"];
  filters: DocumentsList["filters"];
};

const initialBulkArchiveState: DocumentsArchiveStateActionState = { status: "idle" };
const initialBulkTagsState: DocumentsTagsActionState = { status: "idle" };
const archiveStateOptions = [
  { value: "active", label: documentsCopy.archiveState.active },
  { value: "semi_active", label: documentsCopy.archiveState.semi_active },
  { value: "inactive", label: documentsCopy.archiveState.inactive },
  { value: "legal_hold", label: documentsCopy.archiveState.legal_hold },
];
const bulkTagModeOptions = [
  { value: "add", label: documentsCopy.bulkTags.add },
  { value: "remove", label: documentsCopy.bulkTags.remove },
  { value: "replace", label: documentsCopy.bulkTags.replace },
];

export function DocumentsSelectableList({ documents, source, filters }: DocumentsSelectableListProps) {
  const [selectedNames, setSelectedNames] = useState<Set<string>>(() => new Set());
  const hasSelection = selectedNames.size > 0;

  function toggleDocument(name: string) {
    setSelectedNames((current) => {
      const next = new Set(current);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  }

  function toggleAll() {
    setSelectedNames((current) => {
      if (current.size === documents.length) {
        return new Set();
      }
      return new Set(documents.map((document) => document.name));
    });
  }

  function clearSelection() {
    setSelectedNames(new Set());
  }

  return (
    <>
      <BulkToolbar
        documents={documents}
        source={source}
        filters={filters}
        selectedNames={selectedNames}
        hasSelection={hasSelection}
        onToggleAll={toggleAll}
        onClearSelection={clearSelection}
      />
      <div className="grid gap-3 md:hidden">
        {documents.map((document) => (
          <DocumentMobileItem
            key={document.name}
            document={document}
            selected={selectedNames.has(document.name)}
            onToggle={() => toggleDocument(document.name)}
          />
        ))}
      </div>
      <div className="hidden min-w-0 md:block">
        <DocumentsTable documents={documents} filters={filters} selectedNames={selectedNames} onToggle={toggleDocument} />
      </div>
    </>
  );
}

function BulkToolbar({
  documents,
  source,
  filters,
  selectedNames,
  hasSelection,
  onToggleAll,
  onClearSelection,
}: {
  documents: PkspDocument[];
  source: DocumentsList["source"];
  filters: DocumentsList["filters"];
  selectedNames: Set<string>;
  hasSelection: boolean;
  onToggleAll: () => void;
  onClearSelection: () => void;
}) {
  const selectedCount = selectedNames.size;
  const selectedDocumentNames = Array.from(selectedNames);
  const selectionCapabilities = resolveDocumentsSelectionCapabilities(documents, selectedDocumentNames);
  const csvExportHref = buildDocumentsExportHref(filters, selectedDocumentNames, "csv");
  const packageExportHref = buildDocumentsExportHref(filters, selectedDocumentNames, "package");
  const canExportSelection = source === "erpnext" && selectionCapabilities.canExport;
  const selectionWarnings: string[] = [];
  if (source === "erpnext" && hasSelection) {
    if (!selectionCapabilities.canExport) {
      selectionWarnings.push(documentsCopy.bulk.exportIneligible);
    }
    if (!selectionCapabilities.canArchive) {
      selectionWarnings.push(documentsCopy.bulk.archiveIneligible);
    }
    if (!selectionCapabilities.canUpdateTags) {
      selectionWarnings.push(documentsCopy.bulk.tagIneligible);
    }
  }

  return (
    <section aria-label={documentsCopy.bulk.manageA11y} className="grid gap-3 rounded-lg border border-border bg-surface p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <div className="text-sm font-semibold text-text">{documentsCopy.bulk.title}</div>
          <div className="text-xs text-text-soft">
            {selectedCount > 0
              ? documentsCopy.bulk.selectedCount.replace("{count}", new Intl.NumberFormat("fa-IR").format(selectedCount))
              : documentsCopy.bulk.noneSelected}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={onToggleAll} disabled={documents.length === 0}>
            {selectedCount === documents.length && documents.length > 0 ? documentsCopy.bulk.clearSelection : documentsCopy.bulk.selectAll}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={onClearSelection} disabled={!hasSelection}>
            {documentsCopy.bulk.clearSelection}
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-text-soft">
          {source === "erpnext" ? documentsCopy.bulk.erpnextHint : documentsCopy.bulk.fixtureDisabled}
        </p>
        <div className="flex flex-wrap gap-2">
          {canExportSelection ? (
            <>
              <Button asChild size="sm" variant="primary">
                <Link href={csvExportHref} download={documentExportFilename("csv")}>
                  <Download size={15} aria-hidden="true" />
                  {documentsCopy.bulk.exportSelected}
                </Link>
              </Button>
              <Button asChild size="sm" variant="secondary">
                <Link href={packageExportHref} download={documentExportFilename("package")}>
                  <Archive size={15} aria-hidden="true" />
                  {documentsCopy.bulk.exportPackageSelected}
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button type="button" size="sm" disabled>
                <Download size={15} aria-hidden="true" />
                {documentsCopy.bulk.exportSelected}
              </Button>
              <Button type="button" size="sm" variant="secondary" disabled>
                <Archive size={15} aria-hidden="true" />
                {documentsCopy.bulk.exportPackageSelected}
              </Button>
            </>
          )}
        </div>
      </div>
      {selectionWarnings.length > 0 ? (
        <div className="grid gap-1 text-xs text-warning">
          {selectionWarnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      ) : null}
      <BulkArchiveForm
        source={source}
        selectedNames={selectedDocumentNames}
        hasSelection={hasSelection}
        selectionCapabilities={selectionCapabilities}
      />
      <BulkTagsForm
        source={source}
        selectedNames={selectedDocumentNames}
        hasSelection={hasSelection}
        selectionCapabilities={selectionCapabilities}
      />
    </section>
  );
}

function BulkArchiveForm({
  source,
  selectedNames,
  hasSelection,
  selectionCapabilities,
}: {
  source: DocumentsList["source"];
  selectedNames: string[];
  hasSelection: boolean;
  selectionCapabilities: DocumentsSelectionCapabilities;
}) {
  const [state, formAction] = useActionState(updateDocumentsArchiveStateAction, initialBulkArchiveState);
  const enabled = source === "erpnext" && selectionCapabilities.canArchive;
  const disabledReasonFa = !hasSelection
    ? documentsCopy.bulkArchive.noSelection
    : source === "erpnext"
      ? selectionCapabilities.canArchive
        ? undefined
        : documentsCopy.bulk.archiveIneligible
      : documentsCopy.bulkArchive.disabled;

  return (
    <form action={formAction} aria-label={documentsCopy.bulkArchive.title} className="grid gap-3 border-t border-border pt-3">
      <input type="hidden" name="documentNames" value={selectedNames.join(",")} />
      <div className="grid gap-1">
        <div className="text-sm font-semibold text-text">{documentsCopy.bulkArchive.title}</div>
        <p className="text-xs text-text-soft">{documentsCopy.bulkArchive.policy}</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-[12rem_12rem_minmax(0,1fr)_auto]">
        <Select
          name="archiveState"
          label={documentsCopy.bulkArchive.targetState}
          defaultValue="inactive"
          options={archiveStateOptions}
          disabled={!enabled}
        />
        <Input
          type="text"
          inputMode="numeric"
          name="retentionAt"
          label={documentsCopy.bulkArchive.retentionAt}
          placeholder="۲۰۳۱-۰۶-۰۲"
          disabled={!enabled}
        />
        <Textarea
          name="reason"
          label={documentsCopy.bulkArchive.reason}
          disabled={!enabled}
          className="min-h-10 lg:min-h-10"
        />
        <BulkArchiveSubmitButton enabled={enabled} />
      </div>
      {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
      {state.messageFa ? (
        <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
          {state.messageFa}
        </p>
      ) : null}
    </form>
  );
}

function BulkArchiveSubmitButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      size="sm"
      disabled={!enabled || status.pending}
      className="self-end disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      <Archive size={15} aria-hidden="true" />
      {status.pending ? documentsCopy.bulkArchive.pending : documentsCopy.bulkArchive.submit}
    </Button>
  );
}

function BulkTagsForm({
  source,
  selectedNames,
  hasSelection,
  selectionCapabilities,
}: {
  source: DocumentsList["source"];
  selectedNames: string[];
  hasSelection: boolean;
  selectionCapabilities: DocumentsSelectionCapabilities;
}) {
  const [state, formAction] = useActionState(updateDocumentsTagsAction, initialBulkTagsState);
  const enabled = source === "erpnext" && selectionCapabilities.canUpdateTags;
  const disabledReasonFa = !hasSelection
    ? documentsCopy.bulkTags.noSelection
    : source === "erpnext"
      ? selectionCapabilities.canUpdateTags
        ? undefined
        : documentsCopy.bulk.tagIneligible
      : documentsCopy.bulkTags.disabled;

  return (
    <form action={formAction} aria-label={documentsCopy.bulkTags.title} className="grid gap-3 border-t border-border pt-3">
      <input type="hidden" name="documentNames" value={selectedNames.join(",")} />
      <div className="grid gap-1">
        <div className="text-sm font-semibold text-text">{documentsCopy.bulkTags.title}</div>
        <p className="text-xs text-text-soft">{documentsCopy.bulkTags.policy}</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-[12rem_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <Select name="mode" label={documentsCopy.bulkTags.mode} defaultValue="add" options={bulkTagModeOptions} disabled={!enabled} />
        <Input name="tagsText" label={documentsCopy.bulkTags.tagsText} placeholder="خرید، قرارداد" disabled={!enabled} />
        <Textarea
          name="reason"
          label={documentsCopy.bulkTags.reason}
          disabled={!enabled}
          className="min-h-10 lg:min-h-10"
        />
        <BulkTagsSubmitButton enabled={enabled} />
      </div>
      {disabledReasonFa ? <p className="text-sm text-text-muted">{disabledReasonFa}</p> : null}
      {state.messageFa ? (
        <p aria-live="polite" className={`text-sm ${state.status === "success" ? "text-emerald-700" : "text-danger"}`}>
          {state.messageFa}
        </p>
      ) : null}
    </form>
  );
}

function BulkTagsSubmitButton({ enabled }: { enabled: boolean }) {
  const status = useFormStatus();

  return (
    <Button
      type="submit"
      size="sm"
      disabled={!enabled || status.pending}
      className="self-end disabled:border-border disabled:bg-surface-subtle disabled:text-text-soft disabled:opacity-100"
    >
      <Tags size={15} aria-hidden="true" />
      {status.pending ? documentsCopy.bulkTags.pending : documentsCopy.bulkTags.submit}
    </Button>
  );
}

function DocumentsTable({
  documents,
  filters,
  selectedNames,
  onToggle,
}: {
  documents: PkspDocument[];
  filters: DocumentsList["filters"];
  selectedNames: Set<string>;
  onToggle: (name: string) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">{documentsCopy.bulk.selectionColumn}</TableHead>
          <SortableTableHead field="name" filters={filters} label={documentsCopy.table.name} />
          <SortableTableHead field="title" filters={filters} label={documentsCopy.table.title} />
          <SortableTableHead field="category" filters={filters} label={documentsCopy.table.category} />
          <SortableTableHead field="owner" filters={filters} label={documentsCopy.table.owner} />
          <SortableTableHead field="version" filters={filters} label={documentsCopy.table.version} />
          <SortableTableHead field="finalStatus" filters={filters} label={documentsCopy.table.finalStatus} />
          <SortableTableHead field="archiveState" filters={filters} label={documentsCopy.table.archiveState} />
          <TableHead>{documentsCopy.table.capabilities}</TableHead>
          <SortableTableHead field="retentionAt" filters={filters} label={documentsCopy.table.retentionAt} />
          <SortableTableHead field="updatedAt" filters={filters} label={documentsCopy.table.updatedAt} />
        </TableRow>
      </TableHeader>
      <TableBody>
        {documents.map((document) => {
          const selected = selectedNames.has(document.name);
          return (
            <TableRow key={document.name} className={selected ? "bg-surface-subtle" : undefined}>
              <TableCell>
                <input
                  type="checkbox"
                  aria-label={`${documentsCopy.bulk.selectDocument} ${document.name}`}
                  checked={selected}
                  onChange={() => onToggle(document.name)}
                  className="h-4 w-4 rounded border-border-strong accent-[var(--pksp-green-600)]"
                />
              </TableCell>
              <TableCell className="font-semibold">
                <Link href={document.href}>{document.name}</Link>
              </TableCell>
              <TableCell>
                <div className="font-medium">{document.title}</div>
                <div className="text-xs text-text-soft">
                  {document.fileType} · {document.fileSizeLabel}
                </div>
              </TableCell>
              <TableCell>
                <CategoryBadge category={document.category} />
              </TableCell>
              <TableCell>{document.owner}</TableCell>
              <TableCell>{document.version}</TableCell>
              <TableCell>
                <FinalStatusBadge status={document.finalStatus} />
              </TableCell>
              <TableCell>
                <ArchiveStateBadge state={document.archiveState} />
              </TableCell>
              <TableCell>
                <CapabilityBadges document={document} />
              </TableCell>
              <TableCell>{document.retentionAt ? <DateDisplay value={document.retentionAt} /> : "بدون تاریخ"}</TableCell>
              <TableCell>
                <DateDisplay value={document.updatedAt} withTime />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function SortableTableHead({
  field,
  filters,
  label,
}: {
  field: DocumentSortField;
  filters: DocumentsList["filters"];
  label: string;
}) {
  const isActive = filters.sortBy === field;
  const direction = isActive ? filters.sortDir ?? "asc" : undefined;
  const nextDirection = isActive && direction === "asc" ? "desc" : "asc";
  const Icon = !isActive ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown;
  const directionLabel =
    nextDirection === "asc" ? documentsCopy.table.sortAscending : documentsCopy.table.sortDescending;

  return (
    <TableHead aria-sort={isActive ? (direction === "asc" ? "ascending" : "descending") : undefined}>
      <Link
        href={buildDocumentsSortHref(filters, field, nextDirection)}
        className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-text-muted transition-colors hover:bg-surface hover:text-text"
        aria-label={`${documentsCopy.table.sort} ${label} ${directionLabel}`}
      >
        <span>{label}</span>
        <Icon size={14} aria-hidden="true" />
      </Link>
    </TableHead>
  );
}

function DocumentMobileItem({
  document,
  selected,
  onToggle,
}: {
  document: PkspDocument;
  selected: boolean;
  onToggle: () => void;
}) {
  const visibleTags = document.tags.filter((tag) => tag !== documentsCopy.category[document.category]).slice(0, 2);

  return (
    <div className={`grid gap-3 rounded-lg border bg-surface p-4 ${selected ? "border-accent" : "border-border"}`}>
      <div className="flex items-start justify-between gap-3">
        <label className="flex items-center gap-2 text-xs font-medium text-text-muted">
          <input
            type="checkbox"
            aria-label={`${documentsCopy.bulk.selectDocument} ${document.name}`}
            checked={selected}
            onChange={onToggle}
            className="h-4 w-4 rounded border-border-strong accent-[var(--pksp-green-600)]"
          />
          {documentsCopy.bulk.selectionColumn}
        </label>
        <div className="grid justify-items-end gap-1">
          <FinalStatusBadge status={document.finalStatus} />
          <ArchiveStateBadge state={document.archiveState} />
        </div>
      </div>
      <div>
        <Link href={document.href} className="font-semibold text-text">
          {document.title}
        </Link>
        <div className="mt-1 text-xs text-text-muted">{document.name}</div>
      </div>
      <div className="flex flex-wrap gap-1">
        <CategoryBadge category={document.category} />
        {visibleTags.map((tag) => (
          <Badge key={tag} tone="neutral">
            {tag}
          </Badge>
        ))}
      </div>
      <CapabilityBadges document={document} />
      <div className="grid gap-2 text-sm text-text-muted">
        <MobileField label={documentsCopy.table.owner} value={document.owner} />
        <MobileField label={documentsCopy.table.version} value={document.version} />
        <MobileField label={documentsCopy.table.updatedAt} value={<DateDisplay value={document.updatedAt} withTime />} />
        <MobileField label={documentsCopy.table.retentionAt} value={document.retentionAt ? <DateDisplay value={document.retentionAt} /> : "بدون تاریخ"} />
      </div>
    </div>
  );
}

function MobileField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <span>{label}</span>
      <span className="text-text">{value}</span>
    </div>
  );
}

function buildDocumentsExportHref(filters: DocumentsList["filters"], selectedDocumentNames: string[], format: "csv" | "package") {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      params.set(key, value);
    }
  }

  if (selectedDocumentNames.length > 0) {
    params.set("names", selectedDocumentNames.join(","));
  }

  if (format !== "csv") {
    params.set("format", format);
  }

  const query = params.toString();
  return query ? `/api/documents/export?${query}` : "/api/documents/export";
}

function buildDocumentsSortHref(
  filters: DocumentsList["filters"],
  field: DocumentSortField,
  direction: NonNullable<DocumentsList["filters"]["sortDir"]>,
) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value && key !== "sortBy" && key !== "sortDir") {
      params.set(key, value);
    }
  }

  params.set("sortBy", field);
  params.set("sortDir", direction);

  return `/documents?${params.toString()}`;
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

function CapabilityBadges({ document }: { document: PkspDocument }) {
  const capabilities = [
    {
      key: "download",
      enabled: document.capabilities.canDownload,
      enabledLabel: documentsCopy.capability.downloadAllowed,
      disabledLabel: documentsCopy.capability.downloadBlocked,
    },
    {
      key: "export",
      enabled: document.capabilities.canExport,
      enabledLabel: documentsCopy.capability.exportAllowed,
      disabledLabel: documentsCopy.capability.exportBlocked,
    },
    {
      key: "archive",
      enabled: document.capabilities.canChangeArchiveState,
      enabledLabel: documentsCopy.capability.archiveAllowed,
      disabledLabel: documentsCopy.capability.archiveBlocked,
    },
    {
      key: "tags",
      enabled: document.capabilities.canUpdateTags,
      enabledLabel: documentsCopy.capability.tagAllowed,
      disabledLabel: documentsCopy.capability.tagBlocked,
    },
  ];

  return (
    <div className="flex flex-wrap gap-1">
      {capabilities.map((capability) => (
        <Badge key={capability.key} tone={capability.enabled ? "success" : "neutral"}>
          {capability.enabled ? capability.enabledLabel : capability.disabledLabel}
        </Badge>
      ))}
    </div>
  );
}
