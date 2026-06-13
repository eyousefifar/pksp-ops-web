import { describe, expect, it } from "vitest";
import {
  buildDocumentFileRequestHeaders,
  buildDocumentProxyHeaders,
  isDocumentPreviewContentTypeAllowed,
  buildDocumentPreviewProxyHeaders,
} from "@/domains/documents/adapters/frappe/proxy-document-download";

describe("buildDocumentFileRequestHeaders", () => {
  it("sends only the ERPNext sid cookie header", () => {
    const headers = buildDocumentFileRequestHeaders("session-abc-123");

    expect(headers.get("Cookie")).toBe("sid=session-abc-123");
    expect(Array.from(headers.keys())).toEqual(["cookie"]);
  });
});

describe("buildDocumentProxyHeaders", () => {
  it("forwards content-type, content-length, and content-disposition when present", () => {
    const upstream = new Headers();
    upstream.set("content-type", "application/pdf");
    upstream.set("content-length", "1024");
    upstream.set("content-disposition", 'attachment; filename="doc.pdf"');

    const headers = buildDocumentProxyHeaders(upstream);

    expect(headers.get("Content-Type")).toBe("application/pdf");
    expect(headers.get("Content-Length")).toBe("1024");
    expect(headers.get("Content-Disposition")).toBe('attachment; filename="doc.pdf"');
  });

  it("defaults missing content type to application/octet-stream", () => {
    const upstream = new Headers();

    const headers = buildDocumentProxyHeaders(upstream);

    expect(headers.get("Content-Type")).toBe("application/octet-stream");
  });

  it("always sets Cache-Control: no-store", () => {
    const upstream = new Headers();

    const headers = buildDocumentProxyHeaders(upstream);

    expect(headers.get("Cache-Control")).toBe("no-store");
  });

  it("always sets X-Content-Type-Options: nosniff", () => {
    const upstream = new Headers();

    const headers = buildDocumentProxyHeaders(upstream);

    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("does not forward unsafe headers such as set-cookie, authorization, or arbitrary upstream headers", () => {
    const upstream = new Headers();
    upstream.set("content-type", "application/pdf");
    upstream.set("set-cookie", "sid=evil");
    upstream.set("authorization", "Bearer token");
    upstream.set("x-custom-header", "value");

    const headers = buildDocumentProxyHeaders(upstream);

    expect(headers.get("set-cookie")).toBeNull();
    expect(headers.get("authorization")).toBeNull();
    expect(headers.get("x-custom-header")).toBeNull();
    expect(headers.get("Content-Type")).toBe("application/pdf");
  });
});

describe("isDocumentPreviewContentTypeAllowed", () => {
  it("allows application/pdf", () => {
    expect(isDocumentPreviewContentTypeAllowed("application/pdf")).toBe(true);
  });

  it("allows image/png", () => {
    expect(isDocumentPreviewContentTypeAllowed("image/png")).toBe(true);
  });

  it("allows image/jpeg", () => {
    expect(isDocumentPreviewContentTypeAllowed("image/jpeg")).toBe(true);
  });

  it("normalizes casing and parameters such as Application/PDF; charset=utf-8", () => {
    expect(isDocumentPreviewContentTypeAllowed("Application/PDF; charset=utf-8")).toBe(true);
    expect(isDocumentPreviewContentTypeAllowed("IMAGE/PNG; boundary=something")).toBe(true);
    expect(isDocumentPreviewContentTypeAllowed("Image/Jpeg; foo=bar")).toBe(true);
  });

  it("rejects office docs", () => {
    expect(isDocumentPreviewContentTypeAllowed("application/vnd.openxmlformats-officedocument.wordprocessingml.document")).toBe(false);
    expect(isDocumentPreviewContentTypeAllowed("application/msword")).toBe(false);
  });

  it("rejects html", () => {
    expect(isDocumentPreviewContentTypeAllowed("text/html")).toBe(false);
  });

  it("rejects empty string", () => {
    expect(isDocumentPreviewContentTypeAllowed("")).toBe(false);
  });

  it("rejects null", () => {
    expect(isDocumentPreviewContentTypeAllowed(null)).toBe(false);
  });
});

describe("buildDocumentPreviewProxyHeaders", () => {
  it("normalizes allowed content types before sending them downstream", () => {
    const upstream = new Headers();
    upstream.set("content-type", "Application/PDF; charset=utf-8");

    const headers = buildDocumentPreviewProxyHeaders(upstream);

    expect(headers.get("Content-Type")).toBe("application/pdf");
  });

  it("sets Content-Disposition: inline", () => {
    const upstream = new Headers();
    upstream.set("content-type", "image/png");

    const headers = buildDocumentPreviewProxyHeaders(upstream);

    expect(headers.get("Content-Disposition")).toBe("inline");
  });

  it("forwards content-length when present", () => {
    const upstream = new Headers();
    upstream.set("content-type", "image/jpeg");
    upstream.set("content-length", "2048");

    const headers = buildDocumentPreviewProxyHeaders(upstream);

    expect(headers.get("Content-Length")).toBe("2048");
  });

  it("sets Cache-Control: no-store and X-Content-Type-Options: nosniff", () => {
    const upstream = new Headers();
    upstream.set("content-type", "application/pdf");

    const headers = buildDocumentPreviewProxyHeaders(upstream);

    expect(headers.get("Cache-Control")).toBe("no-store");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("does not forward unsafe upstream headers", () => {
    const upstream = new Headers();
    upstream.set("content-type", "application/pdf");
    upstream.set("set-cookie", "sid=evil");
    upstream.set("authorization", "Bearer token");
    upstream.set("x-custom-header", "value");

    const headers = buildDocumentPreviewProxyHeaders(upstream);

    expect(headers.get("set-cookie")).toBeNull();
    expect(headers.get("authorization")).toBeNull();
    expect(headers.get("x-custom-header")).toBeNull();
  });

  it("throws for unsupported preview content types", () => {
    const upstream = new Headers();
    upstream.set("content-type", "text/html");

    expect(() => buildDocumentPreviewProxyHeaders(upstream)).toThrow("Unsupported document preview content type.");
  });

  it("throws for null content type", () => {
    const upstream = new Headers();

    expect(() => buildDocumentPreviewProxyHeaders(upstream)).toThrow("Unsupported document preview content type.");
  });
});
