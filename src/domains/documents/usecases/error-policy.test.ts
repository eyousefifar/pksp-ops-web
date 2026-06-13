import { describe, expect, it } from "vitest";
import {
  resolveDocumentDownloadRouteError,
  resolveDocumentPreviewRouteError,
} from "@/domains/documents/usecases/error-policy";
import { FrappeRequestError } from "@/lib/frappe/errors";

describe("resolveDocumentDownloadRouteError", () => {
  it("maps 401 to login_required", () => {
    const error = new FrappeRequestError({ status: 401, message: "Unauthorized" });
    expect(resolveDocumentDownloadRouteError(error)).toEqual({
      status: 401,
      body: { error: "login_required" },
    });
  });

  it("maps 403 to not_found", () => {
    const error = new FrappeRequestError({ status: 403, message: "Forbidden" });
    expect(resolveDocumentDownloadRouteError(error)).toEqual({
      status: 404,
      body: { error: "not_found" },
    });
  });

  it("maps 404 to not_found", () => {
    const error = new FrappeRequestError({ status: 404, message: "Not Found" });
    expect(resolveDocumentDownloadRouteError(error)).toEqual({
      status: 404,
      body: { error: "not_found" },
    });
  });

  it("maps unknown errors to download_unavailable", () => {
    expect(resolveDocumentDownloadRouteError(new Error("boom"))).toEqual({
      status: 502,
      body: { error: "download_unavailable" },
    });
  });

  it("maps non-401/403/404 FrappeRequestError to download_unavailable", () => {
    const error = new FrappeRequestError({ status: 500, message: "Server Error" });
    expect(resolveDocumentDownloadRouteError(error)).toEqual({
      status: 502,
      body: { error: "download_unavailable" },
    });
  });
});

describe("resolveDocumentPreviewRouteError", () => {
  it("maps 401 to login_required", () => {
    const error = new FrappeRequestError({ status: 401, message: "Unauthorized" });
    expect(resolveDocumentPreviewRouteError(error)).toEqual({
      status: 401,
      body: { error: "login_required" },
    });
  });

  it("maps 403 to not_found", () => {
    const error = new FrappeRequestError({ status: 403, message: "Forbidden" });
    expect(resolveDocumentPreviewRouteError(error)).toEqual({
      status: 404,
      body: { error: "not_found" },
    });
  });

  it("maps 404 to not_found", () => {
    const error = new FrappeRequestError({ status: 404, message: "Not Found" });
    expect(resolveDocumentPreviewRouteError(error)).toEqual({
      status: 404,
      body: { error: "not_found" },
    });
  });

  it("maps unknown errors to preview_unavailable", () => {
    expect(resolveDocumentPreviewRouteError(new Error("boom"))).toEqual({
      status: 502,
      body: { error: "preview_unavailable" },
    });
  });

  it("maps non-401/403/404 FrappeRequestError to preview_unavailable", () => {
    const error = new FrappeRequestError({ status: 500, message: "Server Error" });
    expect(resolveDocumentPreviewRouteError(error)).toEqual({
      status: 502,
      body: { error: "preview_unavailable" },
    });
  });
});
