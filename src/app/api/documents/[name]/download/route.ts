import { NextRequest, NextResponse } from "next/server";
import {
  assertSafeDocumentDownloadUrl,
  fetchDocumentDownloadUrl,
} from "@/domains/documents/adapters/frappe/fetch-document-download-url";
import {
  buildDocumentFileRequestHeaders,
  buildDocumentProxyHeaders,
} from "@/domains/documents/adapters/frappe/proxy-document-download";
import { recordDocumentDownloadAudit } from "@/domains/documents/adapters/frappe/record-document-download-audit";
import { resolveDocumentDownloadRouteError } from "@/domains/documents/usecases/error-policy";
import { resolveModuleRouteState } from "@/domains/platform/route-access";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";

type DocumentDownloadRouteContext = {
  params: Promise<{
    name: string;
  }>;
};

export async function GET(request: NextRequest, context: DocumentDownloadRouteContext) {
  const { name } = await context.params;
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

    const documentName = decodeURIComponent(name);
    const version = request.nextUrl.searchParams.get("version");
    const downloadUrl = await fetchDocumentDownloadUrl({ name: documentName, version, sessionId: session.sid });
    const safeUrl = assertSafeDocumentDownloadUrl(downloadUrl, config.baseUrl);
    const target = safeUrl.startsWith("/") ? new URL(safeUrl, config.baseUrl) : new URL(safeUrl);
    const upstream = await fetch(target, {
      headers: buildDocumentFileRequestHeaders(session.sid),
      cache: "no-store",
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: "download_unavailable" }, { status: 502 });
    }

    await recordDocumentDownloadAudit({ name: documentName, version, sessionId: session.sid });

    return new NextResponse(upstream.body, {
      status: 200,
      headers: buildDocumentProxyHeaders(upstream.headers),
    });
  } catch (error) {
    const routeError = resolveDocumentDownloadRouteError(error);

    return NextResponse.json(routeError.body, { status: routeError.status });
  }
}
