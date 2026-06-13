import { toSafeFrappeError } from "@/lib/frappe/errors";

export type DocumentDownloadRouteError = {
  status: 401 | 404 | 502;
  body: {
    error: "login_required" | "not_found" | "download_unavailable";
  };
};

export type DocumentPreviewRouteError = {
  status: 401 | 404 | 502;
  body: {
    error: "login_required" | "not_found" | "preview_unavailable";
  };
};

export function resolveDocumentDownloadRouteError(error: unknown): DocumentDownloadRouteError {
  const safeError = toSafeFrappeError(error);

  if (safeError.status === 401) {
    return { status: 401, body: { error: "login_required" } };
  }

  if (safeError.status === 403 || safeError.status === 404) {
    return { status: 404, body: { error: "not_found" } };
  }

  return { status: 502, body: { error: "download_unavailable" } };
}

export function resolveDocumentPreviewRouteError(error: unknown): DocumentPreviewRouteError {
  const safeError = toSafeFrappeError(error);

  if (safeError.status === 401) {
    return { status: 401, body: { error: "login_required" } };
  }

  if (safeError.status === 403 || safeError.status === 404) {
    return { status: 404, body: { error: "not_found" } };
  }

  return { status: 502, body: { error: "preview_unavailable" } };
}
