import { describe, expect, it } from "vitest";
import {
  buildDocumentArchiveStatePayload,
  buildDocumentBatchUploadMetadataPayload,
  buildDocumentCreatePayload,
  buildDocumentDigitalStampApplyPayload,
  buildDocumentDigitalStampReversePayload,
  buildDocumentFinalStatusPayload,
  buildDocumentFormTemplateCreatePayload,
  buildDocumentFormTemplateUpdatePayload,
  buildDocumentMetadataPayload,
  buildDocumentVersionRestorePayload,
  buildDocumentsArchiveStatePayload,
  buildDocumentsExportPayload,
  buildDocumentsTagsPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";

describe("contracts", () => {
  describe("documentsFrappeMethods", () => {
    it("contains stable read/Export ERPNext method names", () => {
      expect(documentsFrappeMethods.listDocuments).toBe("pksp_erp.api.documents.list_documents");
      expect(documentsFrappeMethods.getDocumentDetail).toBe("pksp_erp.api.documents.get_document_detail");
      expect(documentsFrappeMethods.exportDocuments).toBe("pksp_erp.api.documents.export_documents");
      expect(documentsFrappeMethods.getDownloadUrl).toBe("pksp_erp.api.documents.get_download_url");
      expect(documentsFrappeMethods.getPreviewUrl).toBe("pksp_erp.api.documents.get_preview_url");
    });

    it("contains stable mutation ERPNext method groups", () => {
      expect(documentsFrappeMethods.createDocument).toBe("pksp_erp.api.documents.create_document");
      expect(documentsFrappeMethods.updateMetadata).toBe("pksp_erp.api.documents.update_metadata");
      expect(documentsFrappeMethods.updateArchiveState).toBe("pksp_erp.api.documents.update_archive_state");
      expect(documentsFrappeMethods.updateFinalStatus).toBe("pksp_erp.api.documents.update_final_status");
      expect(documentsFrappeMethods.restoreVersion).toBe("pksp_erp.api.documents.restore_version");
      expect(documentsFrappeMethods.bulkUpdateArchiveState).toBe("pksp_erp.api.documents.bulk_update_archive_state");
      expect(documentsFrappeMethods.bulkUpdateTags).toBe("pksp_erp.api.documents.bulk_update_tags");
      expect(documentsFrappeMethods.applyDigitalStamp).toBe("pksp_erp.api.documents.apply_digital_stamp");
      expect(documentsFrappeMethods.reverseDigitalStamp).toBe("pksp_erp.api.documents.reverse_digital_stamp");
    });
  });

  describe("buildDocumentsExportPayload", () => {
    it("defaults to filters {} and format csv and omits names when empty", () => {
      expect(buildDocumentsExportPayload()).toEqual({ filters: {}, format: "csv" });
    });

    it("includes names when non-empty", () => {
      const result = buildDocumentsExportPayload({ filters: { category: "meeting" }, format: "package", names: ["DOC-0001", "DOC-0002"] });
      expect(result).toEqual({ filters: { category: "meeting" }, format: "package", names: ["DOC-0001", "DOC-0002"] });
    });

    it("omits names when explicitly empty", () => {
      const result = buildDocumentsExportPayload({ names: [] });
      expect(result).toEqual({ filters: {}, format: "csv" });
    });
  });

  describe("form template builders", () => {
    const section = {
      id: "sec-1",
      label: "اطلاعات پرسنلی",
      fields: [
        {
          id: "fld-1",
          label: "نام و نام خانوادگی",
          type: "text" as const,
          required: true,
          validation: null,
          options: [],
          visibilityRule: null,
        },
      ],
    };

    const baseTemplate = {
      status: "ok" as const,
      label: "فرم قرارداد",
      description: "فرم استاندارد",
      category: "contract" as const,
      version: "1.0.0",
      templateStatus: "active" as const,
      sections: [section],
    };

    it("buildDocumentFormTemplateCreatePayload maps nested sections/fields into snake_case", () => {
      const result = buildDocumentFormTemplateCreatePayload(baseTemplate);
      expect(result).toEqual({
        template: {
          label: "فرم قرارداد",
          description: "فرم استاندارد",
          category: "contract",
          version: "1.0.0",
          status: "active",
          sections: [
            {
              section_id: "sec-1",
              label: "اطلاعات پرسنلی",
              fields: [
                {
                  field_id: "fld-1",
                  label: "نام و نام خانوادگی",
                  field_type: "text",
                  required: true,
                  validation: null,
                  options: [],
                  visibility_rule: null,
                },
              ],
            },
          ],
        },
      });
    });

    it("buildDocumentFormTemplateUpdatePayload preserves template_id and reason alongside snake_case template", () => {
      const result = buildDocumentFormTemplateUpdatePayload({
        ...baseTemplate,
        templateId: "tpl-42",
        reason: "بروزرسانی فیلدها",
      });
      expect(result.template_id).toBe("tpl-42");
      expect(result.reason).toBe("بروزرسانی فیلدها");
      expect(result.template.sections[0].fields[0]).toMatchObject({
        field_id: "fld-1",
        field_type: "text",
        visibility_rule: null,
      });
    });
  });

  describe("metadata builders", () => {
    const metadata = {
      status: "ok" as const,
      documentName: "DOC-0100",
      title: "صورتجلسه کمیته خرید",
      category: "meeting" as const,
      owner: "دبیرخانه",
      department: "واحد اداری",
      project: null,
      folder: "جلسات / خرید",
      classification: "داخلی",
      tags: ["جلسه", "خرید"],
      description: "توضیحات تست",
      relatedRecord: "MEET-0004",
      impactNote: "اثرگذاری بالا",
    };

    it("buildDocumentMetadataPayload maps frontend metadata into snake_case fields", () => {
      const result = buildDocumentMetadataPayload(metadata);
      expect(result).toEqual({
        name: "DOC-0100",
        metadata: {
          title: "صورتجلسه کمیته خرید",
          category: "meeting",
          owner: "دبیرخانه",
          department: "واحد اداری",
          project: null,
          folder: "جلسات / خرید",
          classification: "داخلی",
          tags: ["جلسه", "خرید"],
          description: "توضیحات تست",
          related_record: "MEET-0004",
          impact_note: "اثرگذاری بالا",
        },
      });
    });

    it("buildDocumentCreatePayload includes final_status and archive_state defaults", () => {
      const result = buildDocumentCreatePayload({
        ...metadata,
        initialFinalStatus: "draft" as const,
        initialArchiveState: "active" as const,
      });
      expect(result.metadata).toMatchObject({
        title: "صورتجلسه کمیته خرید",
        related_record: "MEET-0004",
        impact_note: "اثرگذاری بالا",
        final_status: "draft",
        archive_state: "active",
      });
    });

    it("buildDocumentBatchUploadMetadataPayload maps metadata with fixed draft/active defaults and file list", () => {
      const result = buildDocumentBatchUploadMetadataPayload({
        status: "ok" as const,
        titlePrefix: "گزارش",
        namingMode: "sequence" as const,
        category: "financial" as const,
        owner: "مالی",
        department: "واحد مالی",
        project: "PRJ-99",
        folder: "مالی / ۱۴۰۴",
        classification: "مالی",
        tags: ["سال ۱۴۰۴"],
        description: "بارگذاری دسته‌ای",
        relatedRecord: "FIN-0001",
        impactNote: null,
        reason: "بارگذاری اولیه",
        files: [{ fileName: "report.pdf", fileSize: 12345, extension: "pdf" }],
      });
      expect(result.title_prefix).toBe("گزارش");
      expect(result.naming_mode).toBe("sequence");
      expect(result.reason).toBe("بارگذاری اولیه");
      expect(result.files).toEqual([{ file_name: "report.pdf", file_size: 12345, extension: "pdf" }]);
      expect(result.metadata).toMatchObject({
        title: "گزارش",
        category: "financial",
        final_status: "draft",
        archive_state: "active",
        related_record: "FIN-0001",
        impact_note: null,
      });
    });
  });

  describe("workflow, bulk, and stamp builders", () => {
    it("buildDocumentArchiveStatePayload preserves name, archive_state, retention_at, and reason with snake_case keys", () => {
      const result = buildDocumentArchiveStatePayload({
        status: "ok" as const,
        documentName: "DOC-0200",
        archiveState: "semi_active",
        retentionAt: "۱۴۰۴/۰۱/۰۱",
        reason: "اتمام دوره نگهداری فعال",
      });
      expect(result).toEqual({
        name: "DOC-0200",
        archive_state: "semi_active",
        retention_at: "۱۴۰۴/۰۱/۰۱",
        reason: "اتمام دوره نگهداری فعال",
      });
    });

    it("buildDocumentFinalStatusPayload preserves name, final_status, and reason", () => {
      const result = buildDocumentFinalStatusPayload({
        status: "ok" as const,
        documentName: "DOC-0201",
        finalStatus: "final",
        reason: "تایید نهایی مدیر",
      });
      expect(result).toEqual({
        name: "DOC-0201",
        final_status: "final",
        reason: "تایید نهایی مدیر",
      });
    });

    it("buildDocumentVersionRestorePayload preserves name, version_id, version, and reason", () => {
      const result = buildDocumentVersionRestorePayload({
        status: "ok" as const,
        documentName: "DOC-0202",
        versionId: "ver-7",
        versionLabel: "۱.۲.۰",
        reason: "بازگشت به نسخه پایدار",
      });
      expect(result).toEqual({
        name: "DOC-0202",
        version_id: "ver-7",
        version: "۱.۲.۰",
        reason: "بازگشت به نسخه پایدار",
      });
    });

    it("buildDocumentsArchiveStatePayload preserves names, archive_state, retention_at, and reason", () => {
      const result = buildDocumentsArchiveStatePayload({
        status: "ok" as const,
        documentNames: ["DOC-0203", "DOC-0204"],
        archiveState: "inactive",
        retentionAt: null,
        reason: "بایگانی دسته‌ای پایان سال",
      });
      expect(result).toEqual({
        names: ["DOC-0203", "DOC-0204"],
        archive_state: "inactive",
        retention_at: null,
        reason: "بایگانی دسته‌ای پایان سال",
      });
    });

    it("buildDocumentsTagsPayload preserves names, mode, tags, and reason", () => {
      const result = buildDocumentsTagsPayload({
        status: "ok" as const,
        documentNames: ["DOC-0205"],
        mode: "add",
        tags: ["تگ جدید"],
        reason: "افزودن برچسب رده‌بندی",
      });
      expect(result).toEqual({
        names: ["DOC-0205"],
        mode: "add",
        tags: ["تگ جدید"],
        reason: "افزودن برچسب رده‌بندی",
      });
    });

    it("buildDocumentDigitalStampApplyPayload preserves name, stamp_id, retention_at, and reason", () => {
      const result = buildDocumentDigitalStampApplyPayload({
        status: "ok" as const,
        documentName: "DOC-0206",
        stampId: "stamp-1",
        retentionAt: "۱۴۰۴/۱۲/۲۹",
        reason: "اعمال مهر دیجیتال نهایی",
      });
      expect(result).toEqual({
        name: "DOC-0206",
        stamp_id: "stamp-1",
        retention_at: "۱۴۰۴/۱۲/۲۹",
        reason: "اعمال مهر دیجیتال نهایی",
      });
    });

    it("buildDocumentDigitalStampReversePayload preserves name, stamp_id, and reason", () => {
      const result = buildDocumentDigitalStampReversePayload({
        status: "ok" as const,
        documentName: "DOC-0206",
        stampId: "stamp-1",
        reason: "ابطال مهر به درخواست مدیر",
      });
      expect(result).toEqual({
        name: "DOC-0206",
        stamp_id: "stamp-1",
        reason: "ابطال مهر به درخواست مدیر",
      });
    });
  });
});
