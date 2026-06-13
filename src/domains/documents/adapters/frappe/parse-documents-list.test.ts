import { describe, expect, it } from "vitest";
import { parseDocumentsList } from "@/domains/documents/adapters/frappe/parse-documents-list";
import { buildDocumentsFixture } from "@/domains/documents/fixtures/documents-fixture";

describe("parseDocumentsList", () => {
  it("accepts the fixture and returns expected core list data", () => {
    const fixture = buildDocumentsFixture();
    const result = parseDocumentsList(fixture);

    expect(result.source).toBe("fixture");
    expect(result.documents).toHaveLength(4);
    expect(result.documents[0]?.name).toBe("DOC-0008");
    expect(result.documents[0]?.title).toBe("صورتجلسه کمیته خرید");
    expect(result.customViews.map((view) => view.label)).toContain("بازبینی خرید");
    expect(result.folders.map((folder) => folder.path)).toContain("جلسات / خرید");
    expect(result.tags.map((tag) => tag.label)).toContain("خرید");
    expect(result.classifications.map((c) => c.label)).toContain("داخلی");
  });

  it("normalizes ERPNext snake_case top-level management flags", () => {
    const fixture = buildDocumentsFixture();
    const payload = {
      ...fixture,
      canManageFolders: undefined,
      canManageCustomViews: undefined,
      canManageClassifications: undefined,
      canManageFormTemplates: undefined,
      canBatchUpload: undefined,
      can_manage_folders: 1,
      can_manage_custom_views: true,
      can_manage_classifications: 1,
      can_manage_form_templates: true,
      can_batch_upload: 1,
    };

    const result = parseDocumentsList(payload);

    expect(result.canManageFolders).toBe(true);
    expect(result.canManageCustomViews).toBe(true);
    expect(result.canManageClassifications).toBe(true);
    expect(result.canManageFormTemplates).toBe(true);
    expect(result.canBatchUpload).toBe(true);
  });

  it("normalizes ERPNext snake_case document capability fields into document.capabilities", () => {
    const fixture = buildDocumentsFixture();
    const documentPayload = {
      ...fixture.documents[0],
      capabilities: undefined,
      can_download: 1,
      can_export: true,
      can_change_archive_state: 0,
      can_update_tags: 1,
    };

    const result = parseDocumentsList({
      ...fixture,
      documents: [documentPayload],
    });

    expect(result.documents[0]?.capabilities).toEqual({
      canDownload: true,
      canExport: true,
      canChangeArchiveState: false,
      canUpdateTags: true,
    });
  });

  it("rejects invalid list payloads with a thrown validation error", () => {
    const fixture = buildDocumentsFixture();

    expect(() =>
      parseDocumentsList({
        ...fixture,
        documents: [{ ...fixture.documents[0], archiveState: "lost" }],
      }),
    ).toThrow();
  });
});
