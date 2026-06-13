import { describe, expect, it } from "vitest";
import { buildDocumentVersionProxyHref, parseDocumentDetail } from "@/domains/documents/adapters/frappe/parse-document-detail";
import { buildDocumentDetailFixture } from "@/domains/documents/fixtures/documents-fixture";

describe("parseDocumentDetail", () => {
  it("accepts the fixture and returns expected core detail data", () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;
    const result = parseDocumentDetail(fixture);

    expect(result.source).toBe("fixture");
    expect(result.document.name).toBe("DOC-0008");
    expect(result.document.title).toBe("صورتجلسه کمیته خرید");
    expect(result.document.versions[0]?.isCurrent).toBe(true);
    expect(result.document.versions[0]?.version).toBe("v1.2");
    expect(result.document.workflowHistory).toHaveLength(2);
    expect(result.document.shares).toHaveLength(1);
    expect(result.document.comments).toHaveLength(2);
    expect(result.document.digitalStamps).toHaveLength(2);
  });

  it("normalizes ERPNext snake_case version fields such as scan_status and preview_href", () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;
    const versionPayload = {
      ...fixture.document.versions[0],
      scanStatus: undefined,
      previewHref: undefined,
      scan_status: "quarantined",
      preview_href: "/preview/DOC-0008",
    };

    const result = parseDocumentDetail({
      ...fixture,
      document: {
        ...fixture.document,
        versions: [versionPayload],
      },
    });

    expect(result.document.versions[0]?.scanStatus).toBe("quarantined");
    expect(result.document.versions[0]?.previewHref).toBe("/api/documents/DOC-0008/preview?version=v1.2");
  });

  it("rewrites ERPNext raw version file hrefs to local proxy routes", () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;
    const versionPayload = {
      ...fixture.document.versions[0],
      previewHref: "/private/files/current.pdf",
      downloadHref: "/api/method/frappe.handler.download_file?file_url=%2Fprivate%2Ffiles%2Fcurrent.pdf",
    };

    const result = parseDocumentDetail({
      ...fixture,
      source: "erpnext",
      document: {
        ...fixture.document,
        versions: [versionPayload],
      },
    });

    expect(result.document.versions[0]?.previewHref).toBe("/api/documents/DOC-0008/preview?version=v1.2");
    expect(result.document.versions[0]?.downloadHref).toBe("/api/documents/DOC-0008/download?version=v1.2");
  });

  it("preserves null preview/download hrefs", () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;
    const versionPayload = {
      ...fixture.document.versions[0],
      previewHref: null,
      downloadHref: null,
    };

    const result = parseDocumentDetail({
      ...fixture,
      document: {
        ...fixture.document,
        versions: [versionPayload],
      },
    });

    expect(result.document.versions[0]?.previewHref).toBeNull();
    expect(result.document.versions[0]?.downloadHref).toBeNull();
  });

  it("builds encoded local version proxy hrefs", () => {
    expect(
      buildDocumentVersionProxyHref({
        documentName: "DOC 0008/unsafe",
        version: "v1.2 beta",
        kind: "download",
      }),
    ).toBe("/api/documents/DOC%200008%2Funsafe/download?version=v1.2+beta");
  });

  it("defaults missing optional arrays safely", () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;
    const documentWithoutOptionals = { ...fixture.document } as Record<string, unknown>;
    delete documentWithoutOptionals.workflowHistory;
    delete documentWithoutOptionals.shares;
    delete documentWithoutOptionals.comments;
    delete documentWithoutOptionals.digitalStamps;

    const result = parseDocumentDetail({
      ...fixture,
      document: documentWithoutOptionals,
    });

    expect(result.document.workflowHistory).toEqual([]);
    expect(result.document.shares).toEqual([]);
    expect(result.document.comments).toEqual([]);
    expect(result.document.digitalStamps).toEqual([]);
  });

  it("rejects invalid detail payloads with a thrown validation error", () => {
    const fixture = buildDocumentDetailFixture("DOC-0008")!;

    expect(() =>
      parseDocumentDetail({
        ...fixture,
        document: {
          ...fixture.document,
          finalStatus: "unknown_status",
        },
      }),
    ).toThrow();
  });
});
