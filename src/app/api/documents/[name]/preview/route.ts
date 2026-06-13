import { NextRequest, NextResponse } from "next/server";
import { assertSafeDocumentPreviewUrl, fetchDocumentPreviewUrl } from "@/domains/documents/adapters/frappe/fetch-document-preview-url";
import {
  buildDocumentFileRequestHeaders,
  buildDocumentPreviewProxyHeaders,
  isDocumentPreviewContentTypeAllowed,
} from "@/domains/documents/adapters/frappe/proxy-document-download";
import { resolveDocumentPreviewRouteError } from "@/domains/documents/usecases/error-policy";
import { resolveModuleRouteState } from "@/domains/platform/route-access";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getFrappeRuntimeConfig } from "@/lib/env/server";

type DocumentPreviewRouteContext = {
  params: Promise<{
    name: string;
  }>;
};

export async function GET(request: NextRequest, context: DocumentPreviewRouteContext) {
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
    const previewUrl = await fetchDocumentPreviewUrl({ name: documentName, version, sessionId: session.sid });
    const safeUrl = assertSafeDocumentPreviewUrl(previewUrl, config.baseUrl);
    const target = safeUrl.startsWith("/") ? new URL(safeUrl, config.baseUrl) : new URL(safeUrl);
    const upstream = await fetch(target, {
      headers: buildDocumentFileRequestHeaders(session.sid),
      cache: "no-store",
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: "preview_unavailable" }, { status: 502 });
    }

    if (!isDocumentPreviewContentTypeAllowed(upstream.headers.get("content-type"))) {
      return NextResponse.json({ error: "unsupported_preview" }, { status: 415 });
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: buildDocumentPreviewProxyHeaders(upstream.headers),
    });
  } catch (error) {
    const routeError = resolveDocumentPreviewRouteError(error);

    return NextResponse.json(routeError.body, { status: routeError.status });
  }
}
