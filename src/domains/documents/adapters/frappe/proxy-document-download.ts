import "server-only";

const proxiedHeaderNames = ["content-disposition", "content-length"] as const;
const documentPreviewContentTypes = new Set(["application/pdf", "image/png", "image/jpeg"]);

export function buildDocumentFileRequestHeaders(sessionId: string) {
  const headers = new Headers();
  headers.set("Cookie", `sid=${sessionId}`);

  return headers;
}

export function buildDocumentProxyHeaders(upstreamHeaders: Headers) {
  const headers = new Headers();
  headers.set("Content-Type", upstreamHeaders.get("content-type") ?? "application/octet-stream");
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");

  for (const name of proxiedHeaderNames) {
    const value = upstreamHeaders.get(name);
    if (value) {
      headers.set(name, value);
    }
  }

  return headers;
}

export function isDocumentPreviewContentTypeAllowed(contentType: string | null) {
  const normalized = normalizeDocumentPreviewContentType(contentType);

  return Boolean(normalized && documentPreviewContentTypes.has(normalized));
}

export function buildDocumentPreviewProxyHeaders(upstreamHeaders: Headers) {
  const contentType = normalizeDocumentPreviewContentType(upstreamHeaders.get("content-type"));

  if (!contentType || !documentPreviewContentTypes.has(contentType)) {
    throw new Error("Unsupported document preview content type.");
  }

  const headers = new Headers();
  headers.set("Content-Type", contentType);
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Content-Disposition", "inline");

  const contentLength = upstreamHeaders.get("content-length");
  if (contentLength) {
    headers.set("Content-Length", contentLength);
  }

  return headers;
}

function normalizeDocumentPreviewContentType(contentType: string | null) {
  return contentType?.split(";")[0]?.trim().toLowerCase() ?? null;
}
