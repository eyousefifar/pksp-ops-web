import { NextRequest, NextResponse } from "next/server";
import {
  assertSafeDocumentsExportUrl,
  fetchDocumentsExportUrl,
} from "@/domains/documents/adapters/frappe/fetch-documents-export-url";
import { fetchDocumentsList } from "@/domains/documents/adapters/frappe/fetch-documents-list";
import {
  buildDocumentFileRequestHeaders,
  buildDocumentProxyHeaders,
} from "@/domains/documents/adapters/frappe/proxy-document-download";
import {
  normalizeDocumentExportNames,
  normalizeDocumentsExportFormat,
  normalizeDocumentsListFilters,
  type DocumentsListFilters,
  type PkspDocument,
} from "@/domains/documents/model";
import { documentExportFilename } from "@/domains/documents/export-filenames";
import { resolveDocumentDownloadRouteError } from "@/domains/documents/usecases/error-policy";
import { resolveModuleRouteState } from "@/domains/platform/route-access";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";

export async function GET(request: NextRequest) {
  const config = getFrappeRuntimeConfig();
  const currentUser = await getCurrentUser();
  const routeState = resolveModuleRouteState({
    code: "DOC",
    currentUser,
    frappeConfig: config,
  });

  if (routeState.status === "login_required") {
    return NextResponse.json({ error: "login_required" }, { status: 401 });
  }

  if (routeState.status === "forbidden" || config.status === "disabled") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  try {
    const session = await readAuthSession();
    if (!session?.sid) {
      return NextResponse.json({ error: "login_required" }, { status: 401 });
    }

    const filters = normalizeDocumentsListFilters({
      view: request.nextUrl.searchParams.get("view"),
      query: request.nextUrl.searchParams.get("query"),
      category: request.nextUrl.searchParams.get("category"),
      archiveState: request.nextUrl.searchParams.get("archiveState"),
      owner: request.nextUrl.searchParams.get("owner"),
      folder: request.nextUrl.searchParams.get("folder"),
      tag: request.nextUrl.searchParams.get("tag"),
      classification: request.nextUrl.searchParams.get("classification"),
      retentionFrom: request.nextUrl.searchParams.get("retentionFrom"),
      retentionTo: request.nextUrl.searchParams.get("retentionTo"),
      sortBy: request.nextUrl.searchParams.get("sortBy"),
      sortDir: request.nextUrl.searchParams.get("sortDir"),
    });
    const names = normalizeDocumentExportNames(request.nextUrl.searchParams.get("names"));
    const format = normalizeDocumentsExportFormat(request.nextUrl.searchParams.get("format"));
    const exportUrl = await fetchDocumentsExportUrl({ filters, format, names, sessionId: session.sid });
    const safeUrl = assertSafeDocumentsExportUrl(exportUrl, config.baseUrl);
    const target = safeUrl.startsWith("/") ? new URL(safeUrl, config.baseUrl) : new URL(safeUrl);
    const upstream = await fetch(target, {
      headers: buildDocumentFileRequestHeaders(session.sid),
      cache: "no-store",
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: "export_unavailable" }, { status: 502 });
    }

    if (format === "csv") {
      const csvText = await upstream.text();

      if (names.length > 0 && selectedNamesAreMissing(csvText, names)) {
        const fallbackCsv = await buildSelectedDocumentsCsv({
          filters,
          names,
          sessionId: session.sid,
        });

        if (fallbackCsv) {
          return new NextResponse(fallbackCsv, {
            status: 200,
            headers: buildCsvExportHeaders(),
          });
        }
      }

      return new NextResponse(csvText, {
        status: 200,
        headers: buildDocumentExportHeaders(upstream.headers, format),
      });
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: buildDocumentExportHeaders(upstream.headers, format),
    });
  } catch (error) {
    const routeError = resolveDocumentDownloadRouteError(error);
    const body = routeError.body.error === "download_unavailable" ? { error: "export_unavailable" } : routeError.body;

    return NextResponse.json(body, { status: routeError.status });
  }
}

function selectedNamesAreMissing(csvText: string, names: string[]) {
  const exportedNames = new Set(readCsvFirstColumnValues(csvText));

  return names.some((name) => !exportedNames.has(name));
}

function readCsvFirstColumnValues(csvText: string) {
  return csvText
    .split(/\r?\n/)
    .slice(1)
    .map(readFirstCsvCell)
    .filter(Boolean);
}

function readFirstCsvCell(line: string) {
  let value = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];

    if (quoted) {
      if (character === '"' && line[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        value += character;
      }
      continue;
    }

    if (character === ",") {
      break;
    }

    if (character === '"' && value.length === 0) {
      quoted = true;
    } else {
      value += character;
    }
  }

  return value.trim();
}

async function buildSelectedDocumentsCsv({
  filters,
  names,
  sessionId,
}: {
  filters: DocumentsListFilters;
  names: string[];
  sessionId: string;
}) {
  const list = await fetchDocumentsList({ filters, sessionId });
  const documentsByName = new Map(list.documents.map((document) => [document.name, document]));
  const documents = names.map((name) => documentsByName.get(name)).filter((document): document is PkspDocument => Boolean(document));

  if (documents.length !== names.length) {
    return null;
  }

  // QA-008: some ERPNext export builds return a header-only CSV for selected
  // names, so rebuild that CSV from the same live list data the UI already sees.
  return [
    "name,title,category,owner,department,folder,classification,final_status,archive_state,version,file_type,updated_at",
    ...documents.map((document) =>
      [
        document.name,
        document.title,
        document.category,
        document.owner,
        document.department,
        document.folder,
        document.classification,
        document.finalStatus,
        document.archiveState,
        document.version,
        document.fileType,
        document.updatedAt,
      ]
        .map(csvValue)
        .join(","),
    ),
  ].join("\n");
}

function buildCsvExportHeaders() {
  return buildDocumentExportHeaders(
    new Headers({
      "Content-Type": "text/csv; charset=utf-8",
    }),
    "csv",
  );
}

function buildDocumentExportHeaders(upstreamHeaders: Headers, format: "csv" | "package") {
  const headers = buildDocumentProxyHeaders(upstreamHeaders);

  // QA-014: ERPNext can omit Content-Disposition, so the proxy guarantees a useful attachment name.
  if (!headers.get("Content-Disposition")?.trim()) {
    headers.set("Content-Disposition", `attachment; filename="${documentExportFilename(format)}"`);
  }

  return headers;
}

function csvValue(value: string | null | undefined) {
  const text = value ?? "";
  const escaped = text.replaceAll('"', '""');

  return /[",\r\n]/.test(escaped) ? `"${escaped}"` : escaped;
}
