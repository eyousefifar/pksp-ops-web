import { describe, expect, it } from "vitest";
import {
  buildDocumentArchiveStatePayload,
  buildDocumentClassificationCreatePayload,
  buildDocumentClassificationDeletePayload,
  buildDocumentClassificationUpdatePayload,
  buildDocumentCommentCreatePayload,
  buildDocumentCommentResolvePayload,
  buildDocumentBatchUploadMetadataPayload,
  buildDocumentCreatePayload,
  buildDocumentCustomViewCreatePayload,
  buildDocumentCustomViewDeletePayload,
  buildDocumentCustomViewUpdatePayload,
  buildDocumentDetailPayload,
  buildDocumentDigitalStampApplyPayload,
  buildDocumentDigitalStampReversePayload,
  buildDocumentDownloadAuditPayload,
  buildDocumentDownloadPayload,
  buildDocumentFinalStatusPayload,
  buildDocumentFolderCreatePayload,
  buildDocumentFolderDeletePayload,
  buildDocumentFolderRenamePayload,
  buildDocumentFormTemplateCreatePayload,
  buildDocumentFormTemplateRetirePayload,
  buildDocumentFormTemplateUpdatePayload,
  buildDocumentMetadataPayload,
  buildDocumentOcrRequestPayload,
  buildDocumentPreviewPayload,
  buildDocumentRetentionDisposalPayload,
  buildDocumentSharePayload,
  buildDocumentShareRevokePayload,
  buildDocumentVersionRestorePayload,
  buildDocumentsListPayload,
  buildDocumentsArchiveStatePayload,
  buildDocumentsExportPayload,
  buildDocumentsTagsPayload,
  documentsFrappeMethods,
} from "@/domains/documents/adapters/frappe/contracts";
import { assertSafeDocumentsExportUrl } from "@/domains/documents/adapters/frappe/fetch-documents-export-url";
import { assertSafeDocumentDownloadUrl } from "@/domains/documents/adapters/frappe/fetch-document-download-url";
import { assertSafeDocumentPreviewUrl } from "@/domains/documents/adapters/frappe/fetch-document-preview-url";
import {
  buildDocumentFileRequestHeaders,
  buildDocumentPreviewProxyHeaders,
  buildDocumentProxyHeaders,
  isDocumentPreviewContentTypeAllowed,
} from "@/domains/documents/adapters/frappe/proxy-document-download";
import { parseDocumentDetail } from "@/domains/documents/adapters/frappe/parse-document-detail";
import { parseDocumentsList } from "@/domains/documents/adapters/frappe/parse-documents-list";
import { buildDocumentDetailFixture, buildDocumentsFixture } from "@/domains/documents/fixtures/documents-fixture";
import { resolveDocumentDownloadRouteError, resolveDocumentPreviewRouteError } from "@/domains/documents/usecases/error-policy";
import {
  buildDocumentEditableMetadataFields,
  documentArchiveStateResponseSchema,
  documentBatchUploadResultSchema,
  documentCreatedSchema,
  documentFinalStatusResponseSchema,
  documentRetentionDisposalResponseSchema,
  documentsTagsResponseSchema,
  documentUploadedVersionSchema,
  documentVersionRestoreResponseSchema,
  documentMaxUploadBytes,
  documentMetadataFieldNames,
  hasEditableDocumentMetadataFields,
  isDocumentVersionDownloadAllowed,
  isDocumentVersionPreviewAllowed,
  normalizeDocumentExportNames,
  normalizeDocumentsExportFormat,
  normalizeDocumentsListFilters,
  resolveDocumentsSelectionCapabilities,
  validateDocumentArchiveStateInput,
  validateDocumentBatchUploadInput,
  validateDocumentClassificationCreateInput,
  validateDocumentClassificationDeleteInput,
  validateDocumentClassificationUpdateInput,
  validateDocumentCommentCreateInput,
  validateDocumentCommentResolveInput,
  validateDocumentCreateInput,
  validateDocumentCustomViewCreateInput,
  validateDocumentCustomViewDeleteInput,
  validateDocumentCustomViewUpdateInput,
  validateDocumentDigitalStampApplyInput,
  validateDocumentDigitalStampReverseInput,
  validateDocumentFinalStatusInput,
  validateDocumentFolderCreateInput,
  validateDocumentFolderDeleteInput,
  validateDocumentFolderRenameInput,
  validateDocumentFormTemplateCreateInput,
  validateDocumentFormTemplateRetireInput,
  validateDocumentFormTemplateUpdateInput,
  validateDocumentShareInput,
  validateDocumentShareRevokeInput,
  validateDocumentsArchiveStateInput,
  validateDocumentsTagsInput,
  validateDocumentMetadataInput,
  validateDocumentOcrRequestInput,
  validateDocumentRetentionDisposalInput,
  validateDocumentUploadCandidate,
  validateDocumentVersionRestoreInput,
} from "@/domains/documents/model";
import { FrappeRequestError } from "@/lib/frappe/errors";

describe("documents model", () => {
  it("accepts the fixture list", () => {
    const list = parseDocumentsList(buildDocumentsFixture());

    expect(list.documents).toHaveLength(4);
    expect(list.customViews.map((view) => view.label)).toContain("بازبینی خرید");
    expect(list.formTemplates.map((template) => template.label)).toContain("فرم صورتجلسه کمیته خرید");
    expect(list.folders.map((folder) => folder.path)).toContain("جلسات / خرید");
    expect(list.tags.map((tag) => tag.label)).toContain("خرید");
    expect(list.classifications.map((classification) => classification.label)).toContain("داخلی");
  });

  it("accepts library navigation metadata from ERPNext list responses", () => {
    const fixture = buildDocumentsFixture();
    const list = parseDocumentsList({
      ...fixture,
      customViews: undefined,
      formTemplates: undefined,
      classifications: undefined,
      canManageFolders: undefined,
      canManageCustomViews: undefined,
      canManageClassifications: undefined,
      canManageFormTemplates: undefined,
      canBatchUpload: undefined,
      can_manage_folders: 1,
      can_manage_custom_views: 1,
      can_manage_classifications: 1,
      can_batch_upload: 1,
      can_manage_form_templates: 1,
      custom_views: [
        {
          name: "purchase-review",
          label: "بازبینی خرید",
          description: "پیگیری مصوبه‌های خرید",
          filters: { tag: "خرید", classification: "داخلی", sort_by: "updatedAt", sort_dir: "desc" },
          document_count: "3",
          is_default: 1,
          is_shared: true,
        },
      ],
      form_templates: [
        {
          name: "purchase-committee-minutes",
          template_name: "فرم صورتجلسه کمیته خرید",
          description: "ثبت مصوبه‌ها و پیگیری‌ها",
          document_category: "meeting",
          version: "v1.1",
          status: "active",
          modified: "2026-06-03T09:45:00+03:30",
          usage_count: "2",
          sections: [
            {
              section_id: "approval-items",
              title: "مصوبه‌ها",
              fields: [
                {
                  fieldname: "approval_summary",
                  field_label: "خلاصه مصوبه",
                  field_type: "textarea",
                  is_required: 1,
                  validation_rule: "max:2000",
                  visible_when: null,
                },
                {
                  fieldname: "follow_up_owner",
                  field_label: "مسئول پیگیری",
                  field_type: "user",
                  is_required: 0,
                  visibility_rule: "requires_follow_up = true",
                },
              ],
            },
          ],
        },
      ],
      folders: [{ folder_path: "جلسات / خرید", title: "خرید", document_count: "2" }],
      tags: [{ tag: "خرید", document_count: "3" }],
      classification_schemes: [{ name: "CLS-001", label: "داخلی", classification_scheme: "subject", document_count: "4" }],
    });

    expect(list.canManageFolders).toBe(true);
    expect(list.canManageCustomViews).toBe(true);
    expect(list.canManageClassifications).toBe(true);
    expect(list.canBatchUpload).toBe(true);
    expect(list.canManageFormTemplates).toBe(true);
    expect(list.customViews).toEqual([
      {
        id: "purchase-review",
        label: "بازبینی خرید",
        description: "پیگیری مصوبه‌های خرید",
        filters: { tag: "خرید", classification: "داخلی", sortBy: "updatedAt", sortDir: "desc" },
        documentCount: 3,
        isDefault: true,
        isShared: true,
      },
    ]);
    expect(list.formTemplates).toEqual([
      {
        id: "purchase-committee-minutes",
        label: "فرم صورتجلسه کمیته خرید",
        description: "ثبت مصوبه‌ها و پیگیری‌ها",
        category: "meeting",
        version: "v1.1",
        status: "active",
        updatedAt: "2026-06-03T09:45:00+03:30",
        documentCount: 2,
        sections: [
          {
            id: "approval-items",
            label: "مصوبه‌ها",
            fields: [
              {
                id: "approval_summary",
                label: "خلاصه مصوبه",
                type: "textarea",
                required: true,
                validation: "max:2000",
                options: [],
                visibilityRule: null,
              },
              {
                id: "follow_up_owner",
                label: "مسئول پیگیری",
                type: "user",
                required: false,
                validation: null,
                options: [],
                visibilityRule: "requires_follow_up = true",
              },
            ],
          },
        ],
      },
    ]);
    expect(list.folders).toEqual([{ path: "جلسات / خرید", label: "خرید", documentCount: 2 }]);
    expect(list.tags).toEqual([{ label: "خرید", documentCount: 3 }]);
    expect(list.classifications).toEqual([{ id: "CLS-001", label: "داخلی", scheme: "subject", documentCount: 4 }]);
  });

  it("defaults missing list capabilities to locked-down values", () => {
    const fixture = buildDocumentsFixture();
    const documentWithoutCapabilities = { ...fixture.documents[0] } as Record<string, unknown>;
    delete documentWithoutCapabilities.capabilities;
    const list = parseDocumentsList({
      ...fixture,
      documents: [documentWithoutCapabilities],
    });

    expect(list.documents[0].capabilities).toEqual({
      canDownload: false,
      canExport: false,
      canChangeArchiveState: false,
      canUpdateTags: false,
    });

    const partial = parseDocumentsList({
      ...fixture,
      documents: [{ ...documentWithoutCapabilities, capabilities: { canExport: true } }],
    });
    expect(partial.documents[0].capabilities).toEqual({
      canDownload: false,
      canExport: true,
      canChangeArchiveState: false,
      canUpdateTags: false,
    });

    const snakeCaseTopLevel = parseDocumentsList({
      ...fixture,
      documents: [
        {
          ...documentWithoutCapabilities,
          can_download: 1,
          can_export: true,
          can_change_archive_state: false,
          can_update_tags: true,
        },
      ],
    });
    expect(snakeCaseTopLevel.documents[0].capabilities).toEqual({
      canDownload: true,
      canExport: true,
      canChangeArchiveState: false,
      canUpdateTags: true,
    });

    const snakeCaseNested = parseDocumentsList({
      ...fixture,
      documents: [
        {
          ...documentWithoutCapabilities,
          capabilities: {
            can_download: false,
            can_export: true,
            can_change_archive_state: 1,
            can_update_tags: true,
          },
        },
      ],
    });
    expect(snakeCaseNested.documents[0].capabilities).toEqual({
      canDownload: false,
      canExport: true,
      canChangeArchiveState: true,
      canUpdateTags: true,
    });
  });

  it("resolves selected document capabilities conservatively", () => {
    const documents = buildDocumentsFixture().documents.map((document) =>
      document.name === "DOC-0008"
        ? { ...document, capabilities: { canDownload: true, canExport: true, canChangeArchiveState: true, canUpdateTags: true } }
        : document,
    );

    expect(resolveDocumentsSelectionCapabilities(documents, ["DOC-0008"])).toEqual({
      selectedCount: 1,
      canExport: true,
      canArchive: true,
      canUpdateTags: true,
      exportBlockedCount: 0,
      archiveBlockedCount: 0,
      tagBlockedCount: 0,
    });
    expect(resolveDocumentsSelectionCapabilities(documents, ["DOC-0008", "DOC-0012", "UNKNOWN"])).toEqual({
      selectedCount: 3,
      canExport: false,
      canArchive: false,
      canUpdateTags: false,
      exportBlockedCount: 2,
      archiveBlockedCount: 2,
      tagBlockedCount: 2,
    });
  });

  it("filters fixture documents by category, query, and folder", () => {
    const list = buildDocumentsFixture({ category: "technical", query: "پمپ", folder: "پروژه‌ها / مخزن شرق" });

    expect(list.documents.map((document) => document.name)).toEqual(["DOC-0012"]);
  });

  it("normalizes route filters before using them", () => {
    const filters = normalizeDocumentsListFilters({
      archiveState: "unknown",
      query: " پرداخت ",
      owner: " ",
      folder: " جلسات / خرید ",
      tag: " خرید ",
      classification: " داخلی ",
      view: "purchase-review",
      retentionFrom: "۲۰۳۱-۰۶-۰۲",
      retentionTo: "bad-date",
      sortBy: "updatedAt",
      sortDir: "desc",
    });

    expect(filters).toEqual({
      query: "پرداخت",
      view: "purchase-review",
      folder: "جلسات / خرید",
      tag: "خرید",
      classification: "داخلی",
      retentionFrom: "2031-06-02",
      sortBy: "updatedAt",
      sortDir: "desc",
    });
  });

  it("ignores unsafe document sort route fields", () => {
    expect(normalizeDocumentsListFilters({ sortBy: "__proto__", sortDir: "desc" })).toEqual({});
    expect(normalizeDocumentsListFilters({ sortBy: "name", sortDir: "sideways" })).toEqual({ sortBy: "name", sortDir: "asc" });
  });

  it("ignores unsafe document custom view route ids", () => {
    expect(normalizeDocumentsListFilters({ view: "../secret" })).toEqual({});
    expect(normalizeDocumentsListFilters({ view: "purchase-review" })).toEqual({ view: "purchase-review" });
  });

  it("filters fixture documents by selected folder", () => {
    const list = buildDocumentsFixture({ folder: "جلسات / خرید" });

    expect(list.documents.map((document) => document.name)).toEqual(["DOC-0008"]);
  });

  it("filters fixture documents by selected tag", () => {
    const list = buildDocumentsFixture({ tag: "خرید" });

    expect(list.documents.map((document) => document.name)).toEqual(["DOC-0008"]);
  });

  it("filters fixture documents by selected classification", () => {
    const list = buildDocumentsFixture({ classification: "محرمانه داخلی" });

    expect(list.documents.map((document) => document.name)).toEqual(["DOC-0012"]);
  });

  it("restores fixture documents from selected custom views", () => {
    const list = buildDocumentsFixture({ view: "purchase-review" });

    expect(list.filters).toEqual({
      view: "purchase-review",
      tag: "خرید",
      sortBy: "updatedAt",
      sortDir: "desc",
    });
    expect(list.documents.map((document) => document.name)).toEqual(["DOC-0008"]);
    expect(list.customViews.find((view) => view.id === "purchase-review")?.documentCount).toBe(1);
  });

  it("validates custom view mutations before sending them to ERPNext", () => {
    expect(
      validateDocumentCustomViewCreateInput({
        label: " بازبینی خرید ",
        description: " مصوبه‌های خرید ",
        isShared: "1",
        filters: { view: "purchase-review", tag: "خرید", sortBy: "updatedAt", sortDir: "desc" },
      }),
    ).toEqual({
      status: "ok",
      label: "بازبینی خرید",
      description: "مصوبه‌های خرید",
      filters: { tag: "خرید", sortBy: "updatedAt", sortDir: "desc" },
      isShared: true,
    });
    expect(
      validateDocumentCustomViewUpdateInput({
        viewId: "purchase-review",
        label: "بازبینی خرید",
        description: "",
        isShared: "0",
        reason: "اصلاح فیلترها",
        filters: { tag: "خرید" },
      }),
    ).toEqual({
      status: "ok",
      viewId: "purchase-review",
      label: "بازبینی خرید",
      description: null,
      filters: { tag: "خرید" },
      isShared: false,
      reason: "اصلاح فیلترها",
    });
    expect(validateDocumentCustomViewDeleteInput({ viewId: "purchase-review", reason: "نمای تکراری" })).toEqual({
      status: "ok",
      viewId: "purchase-review",
      reason: "نمای تکراری",
    });
  });

  it("rejects unsafe or empty custom view mutations", () => {
    expect(validateDocumentCustomViewCreateInput({ label: "نمای خالی", filters: {} })).toEqual({
      status: "error",
      messageFa: "برای نمای سفارشی حداقل یک فیلتر یا مرتب‌سازی لازم است.",
    });
    expect(
      validateDocumentCustomViewUpdateInput({
        viewId: "../secret",
        label: "بازبینی خرید",
        filters: { tag: "خرید" },
        reason: "اصلاح",
      }),
    ).toEqual({
      status: "error",
      messageFa: "شناسه نمای سفارشی معتبر نیست.",
    });
    expect(validateDocumentCustomViewDeleteInput({ viewId: "purchase-review", reason: "" })).toEqual({
      status: "error",
      messageFa: "دلیل حذف نمای سفارشی الزامی است.",
    });
  });

  it("validates form-template mutations before sending them to ERPNext", () => {
    expect(
      validateDocumentFormTemplateCreateInput({
        label: " فرم صورتجلسه کمیته خرید ",
        description: " ثبت مصوبه‌ها ",
        category: "meeting",
        version: " v1.1 ",
        status: "active",
        sectionId: "approval-items",
        section: " مصوبه‌ها ",
        fieldId: "approval-summary",
        fieldLabel: " خلاصه مصوبه ",
        fieldType: "select",
        required: "1",
        validation: " max:2000 ",
        visibilityRule: " requires_follow_up = true ",
        optionsText: "کم\nمتوسط،زیاد, زیاد",
      }),
    ).toEqual({
      status: "ok",
      label: "فرم صورتجلسه کمیته خرید",
      description: "ثبت مصوبه‌ها",
      category: "meeting",
      version: "v1.1",
      templateStatus: "active",
      sections: [
        {
          id: "approval-items",
          label: "مصوبه‌ها",
          fields: [
            {
              id: "approval-summary",
              label: "خلاصه مصوبه",
              type: "select",
              required: true,
              validation: "max:2000",
              options: ["کم", "متوسط", "زیاد"],
              visibilityRule: "requires_follow_up = true",
            },
          ],
        },
      ],
    });
    expect(
      validateDocumentFormTemplateUpdateInput({
        templateId: "purchase-committee-minutes",
        label: "فرم صورتجلسه کمیته خرید",
        category: "meeting",
        version: "v1.2",
        status: "draft",
        section: "مصوبه‌ها",
        fieldLabel: "خلاصه مصوبه",
        fieldType: "textarea",
        required: "0",
        reason: "اصلاح فیلدهای فرم",
      }),
    ).toMatchObject({
      status: "ok",
      templateId: "purchase-committee-minutes",
      templateStatus: "draft",
      reason: "اصلاح فیلدهای فرم",
    });
    expect(validateDocumentFormTemplateRetireInput({ templateId: "purchase-committee-minutes", reason: "نسخه جدید جایگزین شد" })).toEqual({
      status: "ok",
      templateId: "purchase-committee-minutes",
      reason: "نسخه جدید جایگزین شد",
    });
  });

  it("rejects unsafe or incomplete form-template mutations", () => {
    expect(
      validateDocumentFormTemplateCreateInput({
        label: "",
        category: "meeting",
        version: "v1.0",
        status: "draft",
        section: "اطلاعات اصلی",
        fieldLabel: "تاریخ جلسه",
        fieldType: "date",
      }),
    ).toEqual({ status: "error", messageFa: "عنوان قالب فرم الزامی است." });
    expect(
      validateDocumentFormTemplateCreateInput({
        label: "فرم خرید",
        category: "meeting",
        version: "v1.0",
        status: "active",
        section: "اطلاعات اصلی",
        fieldLabel: "سطح ریسک",
        fieldType: "select",
      }),
    ).toEqual({ status: "error", messageFa: "برای فیلد انتخابی حداقل یک گزینه لازم است." });
    expect(
      validateDocumentFormTemplateUpdateInput({
        templateId: "../secret",
        label: "فرم خرید",
        category: "meeting",
        version: "v1.0",
        status: "draft",
        section: "اطلاعات اصلی",
        fieldLabel: "تاریخ جلسه",
        fieldType: "date",
        reason: "اصلاح",
      }),
    ).toEqual({ status: "error", messageFa: "شناسه قالب فرم معتبر نیست." });
    expect(validateDocumentFormTemplateRetireInput({ templateId: "purchase-committee-minutes", reason: "" })).toEqual({
      status: "error",
      messageFa: "دلیل بازنشسته کردن قالب فرم الزامی است.",
    });
  });

  it("sorts fixture documents by selected list column", () => {
    const byNameDesc = buildDocumentsFixture({ sortBy: "name", sortDir: "desc" });
    const byRetentionAsc = buildDocumentsFixture({ sortBy: "retentionAt", sortDir: "asc" });

    expect(byNameDesc.documents.map((document) => document.name)).toEqual(["DOC-0030", "DOC-0021", "DOC-0012", "DOC-0008"]);
    expect(byRetentionAsc.documents.at(-1)?.name).toBe("DOC-0030");
  });

  it("validates document folder create, rename, and delete requests", () => {
    expect(validateDocumentFolderCreateInput({ folderPath: " پروژه‌ها /  مخزن غرب " })).toEqual({
      status: "ok",
      folderPath: "پروژه‌ها / مخزن غرب",
    });
    expect(
      validateDocumentFolderRenameInput({
        folderPath: "جلسات / خرید",
        newFolderPath: "جلسات / کمیته خرید",
        reason: "اصلاح ساختار کتابخانه",
      }),
    ).toEqual({
      status: "ok",
      folderPath: "جلسات / خرید",
      newFolderPath: "جلسات / کمیته خرید",
      reason: "اصلاح ساختار کتابخانه",
    });
    expect(validateDocumentFolderDeleteInput({ folderPath: "مالی / پرداخت‌ها", reason: "پوشه خالی است" })).toEqual({
      status: "ok",
      folderPath: "مالی / پرداخت‌ها",
      reason: "پوشه خالی است",
    });
  });

  it("rejects unsafe or unaudited document folder mutations", () => {
    expect(validateDocumentFolderCreateInput({ folderPath: "../secret" })).toEqual({
      status: "error",
      messageFa: "مسیر پوشه معتبر نیست.",
    });
    expect(validateDocumentFolderRenameInput({ folderPath: "جلسات / خرید", newFolderPath: "جلسات / خرید", reason: "تکراری" })).toEqual({
      status: "error",
      messageFa: "مسیر جدید باید با مسیر فعلی متفاوت باشد.",
    });
    expect(validateDocumentFolderRenameInput({ folderPath: "جلسات / خرید", newFolderPath: "جلسات / کمیته خرید", reason: "" })).toEqual({
      status: "error",
      messageFa: "دلیل تغییر پوشه الزامی است.",
    });
    expect(validateDocumentFolderDeleteInput({ folderPath: "مالی / پرداخت‌ها", reason: "" })).toEqual({
      status: "error",
      messageFa: "دلیل حذف پوشه الزامی است.",
    });
  });

  it("validates classification scheme create, update, and delete requests", () => {
    expect(
      validateDocumentClassificationCreateInput({
        label: " محرمانه داخلی ",
        scheme: "subject",
        description: " قابل استفاده برای اسناد داخلی محدود ",
      }),
    ).toEqual({
      status: "ok",
      label: "محرمانه داخلی",
      scheme: "subject",
      description: "قابل استفاده برای اسناد داخلی محدود",
    });
    expect(
      validateDocumentClassificationUpdateInput({
        classificationId: "CLS-001",
        label: "محرمانه",
        scheme: "composite",
        description: "",
        reason: "اصلاح عنوان",
      }),
    ).toEqual({
      status: "ok",
      classificationId: "CLS-001",
      label: "محرمانه",
      scheme: "composite",
      description: null,
      reason: "اصلاح عنوان",
    });
    expect(validateDocumentClassificationDeleteInput({ classificationId: "CLS-001", reason: "بدون استفاده" })).toEqual({
      status: "ok",
      classificationId: "CLS-001",
      reason: "بدون استفاده",
    });
  });

  it("rejects invalid classification scheme mutations", () => {
    expect(validateDocumentClassificationCreateInput({ label: "", scheme: "subject" })).toEqual({
      status: "error",
      messageFa: "عنوان طبقه‌بندی الزامی است.",
    });
    expect(validateDocumentClassificationCreateInput({ label: "داخلی", scheme: "secret" })).toEqual({
      status: "error",
      messageFa: "طرح طبقه‌بندی معتبر نیست.",
    });
    expect(
      validateDocumentClassificationUpdateInput({
        classificationId: "",
        label: "داخلی",
        scheme: "subject",
        reason: "اصلاح",
      }),
    ).toEqual({
      status: "error",
      messageFa: "شناسه طبقه‌بندی معتبر نیست.",
    });
    expect(validateDocumentClassificationDeleteInput({ classificationId: "CLS-001", reason: "" })).toEqual({
      status: "error",
      messageFa: "دلیل حذف طبقه‌بندی الزامی است.",
    });
  });

  it("filters fixture documents by retention date range", () => {
    const list = buildDocumentsFixture({ retentionFrom: "2033-01-01", retentionTo: "2036-12-31" });

    expect(list.documents.map((document) => document.name)).toEqual(["DOC-0012", "DOC-0021"]);
  });

  it("normalizes selected document names for export", () => {
    expect(normalizeDocumentExportNames("DOC-0008,DOC-0012, ../secret , DOC-0008")).toEqual(["DOC-0008", "DOC-0012"]);
  });

  it("allows only known document export formats", () => {
    expect(normalizeDocumentsExportFormat("package")).toBe("package");
    expect(normalizeDocumentsExportFormat("csv")).toBe("csv");
    expect(normalizeDocumentsExportFormat(" zip ")).toBe("csv");
    expect(normalizeDocumentsExportFormat(null)).toBe("csv");
  });

  it("caps selected document export names before ERPNext receives them", () => {
    const names = Array.from({ length: 120 }, (_, index) => `DOC-${index.toString().padStart(4, "0")}`);

    expect(normalizeDocumentExportNames(names.join(","))).toHaveLength(100);
  });

  it("validates bulk archive-state updates before sending to ERPNext", () => {
    const result = validateDocumentsArchiveStateInput({
      documentNames: "DOC-0008,DOC-0012,../secret,DOC-0008",
      archiveState: "inactive",
      retentionAt: "۲۰۳۱-۰۶-۰۲",
      reason: " پایان چرخه گروهی ",
    });

    expect(result).toEqual({
      status: "ok",
      documentNames: ["DOC-0008", "DOC-0012"],
      archiveState: "inactive",
      retentionAt: "2031-06-02",
      reason: "پایان چرخه گروهی",
    });
  });

  it("rejects bulk archive-state updates without selected documents", () => {
    expect(
      validateDocumentsArchiveStateInput({
        documentNames: "../secret",
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه گروهی",
      }),
    ).toEqual({ status: "error", messageFa: "حداقل یک مستند برای بایگانی گروهی انتخاب کنید." });
  });

  it("validates bulk tag updates before sending to ERPNext", () => {
    const result = validateDocumentsTagsInput({
      documentNames: "DOC-0008,DOC-0012,../secret,DOC-0008",
      mode: "add",
      tagsText: "خرید، قرارداد, خرید\nمصوبه",
      reason: " دسته‌بندی گروهی ",
    });

    expect(result).toEqual({
      status: "ok",
      documentNames: ["DOC-0008", "DOC-0012"],
      mode: "add",
      tags: ["خرید", "قرارداد", "مصوبه"],
      reason: "دسته‌بندی گروهی",
    });
  });

  it("rejects unsafe or unaudited bulk tag updates", () => {
    expect(validateDocumentsTagsInput({ documentNames: "../secret", mode: "add", tagsText: "خرید", reason: "گروهی" })).toEqual({
      status: "error",
      messageFa: "حداقل یک مستند برای تغییر برچسب انتخاب کنید.",
    });
    expect(validateDocumentsTagsInput({ documentNames: "DOC-0008", mode: "merge", tagsText: "خرید", reason: "گروهی" })).toEqual({
      status: "error",
      messageFa: "نوع تغییر برچسب معتبر نیست.",
    });
    expect(validateDocumentsTagsInput({ documentNames: "DOC-0008", mode: "add", tagsText: "", reason: "گروهی" })).toEqual({
      status: "error",
      messageFa: "حداقل یک برچسب برای تغییر گروهی وارد کنید.",
    });
    expect(validateDocumentsTagsInput({ documentNames: "DOC-0008", mode: "add", tagsText: "خرید", reason: "" })).toEqual({
      status: "error",
      messageFa: "دلیل تغییر برچسب گروهی الزامی است.",
    });
  });

  it("rejects invalid archive states", () => {
    const fixture = buildDocumentsFixture();

    expect(() =>
      parseDocumentsList({
        ...fixture,
        documents: [{ ...fixture.documents[0], archiveState: "lost" }],
      }),
    ).toThrow();
  });

  it("validates archive-state updates before sending to ERPNext", () => {
    const result = validateDocumentArchiveStateInput({
      documentName: "DOC-0008",
      archiveState: "inactive",
      retentionAt: "۲۰۳۱-۰۶-۰۲",
      reason: " پایان چرخه فعال مستند ",
    });

    expect(result).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      archiveState: "inactive",
      retentionAt: "2031-06-02",
      reason: "پایان چرخه فعال مستند",
    });
  });

  it("allows legal hold archive updates without a retention date", () => {
    const result = validateDocumentArchiveStateInput({
      documentName: "DOC-0030",
      archiveState: "legal_hold",
      retentionAt: "",
      reason: "درخواست حقوقی",
    });

    expect(result).toMatchObject({ status: "ok", archiveState: "legal_hold", retentionAt: null });
  });

  it("rejects archive-state updates without required reason or retention date", () => {
    expect(
      validateDocumentArchiveStateInput({
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "",
      }),
    ).toEqual({ status: "error", messageFa: "دلیل تغییر وضعیت بایگانی الزامی است." });
    expect(
      validateDocumentArchiveStateInput({
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "",
        reason: "پایان چرخه فعال",
      }),
    ).toEqual({ status: "error", messageFa: "تاریخ نگهداری برای این وضعیت بایگانی الزامی است." });
    expect(
      validateDocumentArchiveStateInput({
        documentName: "DOC-0008",
        archiveState: "active",
        retentionAt: "2031-99-02",
        reason: "اصلاح تاریخ",
      }),
    ).toEqual({ status: "error", messageFa: "تاریخ نگهداری معتبر نیست." });
  });

  it("validates retention disposal requests before sending to ERPNext", () => {
    const result = validateDocumentRetentionDisposalInput({
      documentName: "DOC-0008",
      archiveState: "inactive",
      retentionAt: "۲۰۳۱-۰۶-۰۲",
      reason: " پایان چرخه نگهداری ",
    });

    expect(result).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      archiveState: "inactive",
      retentionAt: "2031-06-02",
      reason: "پایان چرخه نگهداری",
    });

    expect(
      validateDocumentRetentionDisposalInput({
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "2031-06-02T00:00:00",
        reason: "پایان چرخه نگهداری",
      }),
    ).toMatchObject({
      status: "ok",
      retentionAt: "2031-06-02",
    });
  });

  it("rejects retention disposal for legal hold and non-inactive archive states", () => {
    expect(
      validateDocumentRetentionDisposalInput({
        documentName: "DOC-0030",
        archiveState: "legal_hold",
        retentionAt: "",
        reason: "درخواست حقوقی",
      }),
    ).toEqual({ status: "error", messageFa: "توقف حقوقی مانع حذف یا امحای مستند است." });
    expect(
      validateDocumentRetentionDisposalInput({
        documentName: "DOC-0008",
        archiveState: "active",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه",
      }),
    ).toEqual({ status: "error", messageFa: "امحا فقط برای مستندهای بایگانی‌شده (غیرفعال) مجاز است." });
    expect(
      validateDocumentRetentionDisposalInput({
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "2031-99-02",
        reason: "پایان چرخه",
      }),
    ).toEqual({ status: "error", messageFa: "تاریخ نگهداری معتبر نیست." });
    expect(
      validateDocumentRetentionDisposalInput({
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "",
        reason: "",
      }),
    ).toEqual({ status: "error", messageFa: "دلیل درخواست امحا الزامی است." });
  });

  it("validates final-status updates before sending to ERPNext", () => {
    const result = validateDocumentFinalStatusInput({
      documentName: "DOC-0008",
      finalStatus: "final",
      reason: " تصویب نسخه نهایی ",
    });

    expect(result).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      finalStatus: "final",
      reason: "تصویب نسخه نهایی",
    });
  });

  it("rejects invalid final-status updates", () => {
    expect(
      validateDocumentFinalStatusInput({
        documentName: "DOC-0008",
        finalStatus: "published",
        reason: "تصویب",
      }),
    ).toEqual({ status: "error", messageFa: "وضعیت نهایی معتبر نیست." });
    expect(
      validateDocumentFinalStatusInput({
        documentName: "DOC-0008",
        finalStatus: "final",
        reason: "",
      }),
    ).toEqual({ status: "error", messageFa: "دلیل تغییر وضعیت نهایی الزامی است." });
  });

  it("validates version restore requests before sending to ERPNext", () => {
    const result = validateDocumentVersionRestoreInput({
      documentName: "DOC-0008",
      versionId: " DOC-0008-previous ",
      versionLabel: " v1.0 ",
      reason: " بازگشت به نسخه پایدار ",
    });

    expect(result).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      versionId: "DOC-0008-previous",
      versionLabel: "v1.0",
      reason: "بازگشت به نسخه پایدار",
    });
  });

  it("rejects invalid version restore requests", () => {
    expect(
      validateDocumentVersionRestoreInput({
        documentName: "DOC-0008",
        versionId: "",
        reason: "بازگشت",
      }),
    ).toEqual({ status: "error", messageFa: "نسخه هدف معتبر نیست." });
    expect(
      validateDocumentVersionRestoreInput({
        documentName: "DOC-0008",
        versionId: "DOC-0008-previous",
        reason: "",
      }),
    ).toEqual({ status: "error", messageFa: "دلیل بازیابی نسخه الزامی است." });
  });

  it("validates document share requests before sending to ERPNext", () => {
    const result = validateDocumentShareInput({
      documentName: "DOC-0008",
      recipient: " manager@example.com ",
      expiresAt: "۲۰۳۱-۰۶-۰۲",
      message: " برای بازبینی لطفا مشاهده شود ",
    });

    expect(result).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      recipient: "manager@example.com",
      expiresAt: "2031-06-02",
      message: "برای بازبینی لطفا مشاهده شود",
    });
  });

  it("rejects invalid document share requests", () => {
    expect(
      validateDocumentShareInput({
        documentName: "",
        recipient: "manager@example.com",
      }),
    ).toEqual({ status: "error", messageFa: "شناسه مستند معتبر نیست." });
    expect(
      validateDocumentShareInput({
        documentName: "DOC-0008",
        recipient: "not-an-email",
      }),
    ).toEqual({ status: "error", messageFa: "گیرنده اشتراک معتبر نیست." });
    expect(
      validateDocumentShareInput({
        documentName: "DOC-0008",
        recipient: "manager@example.com",
        expiresAt: "2031-99-02",
      }),
    ).toEqual({ status: "error", messageFa: "تاریخ انقضا معتبر نیست." });
    expect(
      validateDocumentShareInput({
        documentName: "DOC-0008",
        recipient: "manager@example.com",
        message: "x".repeat(2_001),
      }),
    ).toEqual({ status: "error", messageFa: "طول پیام اشتراک بیش از حد مجاز است." });
  });

  it("validates document share revoke requests before sending to ERPNext", () => {
    const result = validateDocumentShareRevokeInput({
      documentName: "DOC-0008",
      shareId: " DOC-0008-share-manager ",
      reason: " لغو دسترسی پس از پایان بازبینی ",
    });

    expect(result).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      shareId: "DOC-0008-share-manager",
      reason: "لغو دسترسی پس از پایان بازبینی",
    });
  });

  it("rejects invalid document share revoke requests", () => {
    expect(
      validateDocumentShareRevokeInput({
        documentName: "DOC-0008",
        shareId: "",
        reason: "لغو",
      }),
    ).toEqual({ status: "error", messageFa: "شناسه اشتراک معتبر نیست." });
    expect(
      validateDocumentShareRevokeInput({
        documentName: "DOC-0008",
        shareId: "DOC-0008-share-manager",
        reason: "",
      }),
    ).toEqual({ status: "error", messageFa: "دلیل لغو اشتراک الزامی است." });
  });

  it("validates document comments and extracts safe mentions", () => {
    const result = validateDocumentCommentCreateInput({
      documentName: "DOC-0008",
      body: " لطفا @secretariat و @project.manager این بند را ببینند. @secretariat ",
    });

    expect(result).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      body: "لطفا @secretariat و @project.manager این بند را ببینند. @secretariat",
      mentions: ["secretariat", "project.manager"],
    });
  });

  it("rejects empty or oversized document comments", () => {
    expect(validateDocumentCommentCreateInput({ documentName: "DOC-0008", body: "" })).toEqual({
      status: "error",
      messageFa: "متن نظر الزامی است.",
    });
    expect(validateDocumentCommentCreateInput({ documentName: "DOC-0008", body: "x".repeat(2_001) })).toEqual({
      status: "error",
      messageFa: "طول متن نظر بیش از حد مجاز است.",
    });
  });

  it("validates document comment resolution before sending to ERPNext", () => {
    const result = validateDocumentCommentResolveInput({
      documentName: "DOC-0008",
      commentId: " DOC-0008-comment-open ",
      reason: " نظر بررسی و اصلاح شد ",
    });

    expect(result).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      commentId: "DOC-0008-comment-open",
      reason: "نظر بررسی و اصلاح شد",
    });
  });

  it("rejects invalid document comment resolution requests", () => {
    expect(
      validateDocumentCommentResolveInput({
        documentName: "DOC-0008",
        commentId: "",
        reason: "حل شد",
      }),
    ).toEqual({ status: "error", messageFa: "شناسه نظر معتبر نیست." });
    expect(
      validateDocumentCommentResolveInput({
        documentName: "DOC-0008",
        commentId: "DOC-0008-comment-open",
        reason: "",
      }),
    ).toEqual({ status: "error", messageFa: "دلیل حل نظر الزامی است." });
  });

  it("validates OCR requests before sending them to ERPNext", () => {
    expect(
      validateDocumentOcrRequestInput({
        documentName: " DOC-0008 ",
        reason: " پردازش متن اسکن برای جستجوی محتوایی ",
      }),
    ).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      reason: "پردازش متن اسکن برای جستجوی محتوایی",
    });
    expect(validateDocumentOcrRequestInput({ documentName: "", reason: "نیاز به OCR" })).toEqual({
      status: "error",
      messageFa: "شناسه مستند معتبر نیست.",
    });
    expect(validateDocumentOcrRequestInput({ documentName: "DOC-0008", reason: "" })).toEqual({
      status: "error",
      messageFa: "دلیل درخواست OCR الزامی است.",
    });
  });

  it("validates digital stamp apply and reverse requests before sending them to ERPNext", () => {
    expect(
      validateDocumentDigitalStampApplyInput({
        documentName: " DOC-0008 ",
        stampId: " archive-inactive ",
        retentionAt: "۲۰۳۱-۰۶-۰۲",
        reason: " آماده انتقال به بایگانی ",
      }),
    ).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      stampId: "archive-inactive",
      retentionAt: "2031-06-02",
      reason: "آماده انتقال به بایگانی",
    });
    expect(
      validateDocumentDigitalStampReverseInput({
        documentName: "DOC-0008",
        stampId: "archive-inactive",
        reason: "ثبت اشتباه مهر",
      }),
    ).toEqual({
      status: "ok",
      documentName: "DOC-0008",
      stampId: "archive-inactive",
      reason: "ثبت اشتباه مهر",
    });
    expect(validateDocumentDigitalStampApplyInput({ documentName: "DOC-0008", stampId: "", reason: "ثبت مهر" })).toEqual({
      status: "error",
      messageFa: "شناسه مهر دیجیتال معتبر نیست.",
    });
    expect(
      validateDocumentDigitalStampReverseInput({
        documentName: "DOC-0008",
        stampId: "archive-inactive",
        reason: "",
      }),
    ).toEqual({ status: "error", messageFa: "دلیل بازگشت مهر دیجیتال الزامی است." });
  });

  it("validates create-document metadata before sending to ERPNext", () => {
    const result = validateDocumentCreateInput({
      title: " سند کنترل کیفیت ",
      category: "policy",
      owner: "تضمین کیفیت",
      department: "کیفیت",
      folder: "دستورالعمل‌ها",
      classification: "داخلی",
      tagsText: "کیفیت، سند",
      description: " ایجاد سند جدید ",
      relatedRecord: "",
    });

    expect(result).toEqual({
      status: "ok",
      title: "سند کنترل کیفیت",
      category: "policy",
      owner: "تضمین کیفیت",
      department: "کیفیت",
      project: null,
      folder: "دستورالعمل‌ها",
      classification: "داخلی",
      tags: ["کیفیت", "سند"],
      description: "ایجاد سند جدید",
      relatedRecord: null,
      impactNote: null,
      initialFinalStatus: "draft",
      initialArchiveState: "active",
    });
  });

  it("rejects incomplete create-document metadata", () => {
    expect(
      validateDocumentCreateInput({
        title: "",
        category: "meeting",
      }),
    ).toEqual({ status: "error", messageFa: "عنوان مستند الزامی است." });
    expect(
      validateDocumentCreateInput({
        title: "مستند جدید",
        category: "unknown",
      }),
    ).toEqual({ status: "error", messageFa: "دسته مستند معتبر نیست." });
  });

  it("validates batch scanned intake before sending to ERPNext", () => {
    const result = validateDocumentBatchUploadInput({
      title: " اسکن کمیته خرید ",
      category: "meeting",
      owner: "دبیرخانه",
      department: "واحد اداری",
      folder: "جلسات / خرید",
      classification: "داخلی",
      tagsText: "اسکن، خرید",
      description: " ورود گروهی اسکن‌های کمیته خرید ",
      namingMode: "file_name",
      reason: "ثبت اسکن‌های دریافتی",
      files: [
        { fileName: "scan-001.pdf", fileSize: 1024 },
        { fileName: "scan-002.jpg", fileSize: 2048 },
      ],
    });

    expect(result).toEqual({
      status: "ok",
      titlePrefix: "اسکن کمیته خرید",
      namingMode: "file_name",
      category: "meeting",
      owner: "دبیرخانه",
      department: "واحد اداری",
      project: null,
      folder: "جلسات / خرید",
      classification: "داخلی",
      tags: ["اسکن", "خرید"],
      description: "ورود گروهی اسکن‌های کمیته خرید",
      relatedRecord: null,
      impactNote: null,
      reason: "ثبت اسکن‌های دریافتی",
      files: [
        { fileName: "scan-001.pdf", fileSize: 1024, extension: "pdf" },
        { fileName: "scan-002.jpg", fileSize: 2048, extension: "jpg" },
      ],
    });
  });

  it("rejects unsafe batch scanned intake files", () => {
    expect(
      validateDocumentBatchUploadInput({
        title: "اسکن کمیته خرید",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        folder: "جلسات / خرید",
        classification: "داخلی",
        description: "ورود گروهی اسکن‌ها",
        namingMode: "file_name",
        reason: "ثبت اسکن‌ها",
        files: [],
      }),
    ).toEqual({ status: "error", messageFa: "انتخاب حداقل یک فایل برای ورود گروهی الزامی است." });
    expect(
      validateDocumentBatchUploadInput({
        title: "اسکن کمیته خرید",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        folder: "جلسات / خرید",
        classification: "داخلی",
        description: "ورود گروهی اسکن‌ها",
        namingMode: "file_name",
        reason: "ثبت اسکن‌ها",
        files: [{ fileName: "scan.exe", fileSize: 1024 }],
      }),
    ).toEqual({ status: "error", messageFa: "نوع یکی از فایل‌های ورود گروهی مجاز نیست." });
  });

  it("normalizes create-document ERPNext responses", () => {
    expect(documentCreatedSchema.parse({ name: "DOC-0042" })).toEqual({ name: "DOC-0042" });
    expect(documentCreatedSchema.parse({ document_name: "DOC-0042" })).toEqual({ name: "DOC-0042" });
    expect(documentCreatedSchema.parse("DOC-0042")).toEqual({ name: "DOC-0042" });
  });

  it("normalizes uploaded-version ERPNext responses", () => {
    expect(
      documentUploadedVersionSchema.parse({
        name: "DOC-0042-V1",
        version: "v1.0",
        is_current: 1,
        file_name: "quality.pdf",
        uploaded_at: "2026-06-03T11:00:00+03:30",
      }),
    ).toEqual({
      id: "DOC-0042-V1",
      version: "v1.0",
      isCurrent: true,
      fileName: "quality.pdf",
      uploadedAt: "2026-06-03T11:00:00+03:30",
    });
  });

  it("validates archive-state and final-status ERPNext responses", () => {
    expect(
      documentArchiveStateResponseSchema.parse({
        status: "ok",
        name: "DOC-0042",
        archive_state: "semi_active",
        retention_at: "2031-06-02",
      }),
    ).toEqual({
      status: "ok",
      name: "DOC-0042",
      archive_state: "semi_active",
      retention_at: "2031-06-02",
    });

    expect(
      documentFinalStatusResponseSchema.parse({
        status: "ok",
        name: "DOC-0042",
        final_status: "in_review",
      }),
    ).toEqual({
      status: "ok",
      name: "DOC-0042",
      final_status: "in_review",
    });
  });

  it("validates bulk-tag ERPNext responses", () => {
    expect(
      documentsTagsResponseSchema.parse({
        status: "ok",
        updated: ["DOC-0042", "DOC-0043"],
        mode: "add",
        tags: ["خرید", "مصوبه"],
      }),
    ).toEqual({
      status: "ok",
      updated: ["DOC-0042", "DOC-0043"],
      mode: "add",
      tags: ["خرید", "مصوبه"],
    });

    expect(() =>
      documentsTagsResponseSchema.parse({
        status: "ok",
        updated: ["DOC-0042"],
        mode: "merge",
        tags: ["خرید"],
      }),
    ).toThrow();
  });

  it("validates version-restore ERPNext responses", () => {
    expect(
      documentVersionRestoreResponseSchema.parse({
        status: "ok",
        name: "DOC-0042",
        version_id: "DOC-0042-V1",
        version: "v1.0",
      }),
    ).toEqual({
      status: "ok",
      name: "DOC-0042",
      version_id: "DOC-0042-V1",
      version: "v1.0",
    });
  });

  it("validates retention-disposal ERPNext responses", () => {
    expect(
      documentRetentionDisposalResponseSchema.parse({
        status: "ok",
        name: "DOC-0042",
        archive_state: "inactive",
        retention_at: "2031-06-02",
      }),
    ).toEqual({
      status: "ok",
      name: "DOC-0042",
      archive_state: "inactive",
      retention_at: "2031-06-02",
    });

    expect(
      documentRetentionDisposalResponseSchema.parse({
        status: "ok",
        name: "DOC-0043",
        archive_state: "inactive",
      }),
    ).toEqual({
      status: "ok",
      name: "DOC-0043",
      archive_state: "inactive",
      retention_at: null,
    });

    expect(() =>
      documentRetentionDisposalResponseSchema.parse({
        status: "ok",
        name: "DOC-0044",
        archive_state: "legal_hold",
        retention_at: "2031-06-02",
      }),
    ).toThrow();
  });

  it("normalizes batch-upload ERPNext responses", () => {
    expect(
      documentBatchUploadResultSchema.parse({
        batch_id: "BATCH-001",
        accepted_count: "1",
        failed_count: 1,
        report_href: "/api/method/pksp_erp.api.documents.batch_report?batch_id=BATCH-001",
        items: [
          {
            file_name: "scan-001.pdf",
            document_name: "DOC-0100",
            document_title: "اسکن کمیته خرید - scan-001",
            status: "accepted",
          },
          {
            file_name: "scan-002.exe",
            status: "failed",
            error: "unsafe_extension",
          },
        ],
      }),
    ).toEqual({
      batchId: "BATCH-001",
      acceptedCount: 1,
      failedCount: 1,
      reportHref: "/api/method/pksp_erp.api.documents.batch_report?batch_id=BATCH-001",
      items: [
        {
          fileName: "scan-001.pdf",
          documentName: "DOC-0100",
          title: "اسکن کمیته خرید - scan-001",
          status: "accepted",
          message: null,
        },
        {
          fileName: "scan-002.exe",
          documentName: null,
          title: null,
          status: "failed",
          message: "unsafe_extension",
        },
      ],
    });
  });

  it("accepts the fixture detail payload", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");

    expect(detail).not.toBeNull();
    const parsed = parseDocumentDetail(detail);

    expect(parsed.document.versions[0]?.isCurrent).toBe(true);
    expect(parsed.document.versions[0]?.scanStatus).toBe("clean");
    expect(parsed.document.versions[0]?.previewHref).toContain("/preview");
    expect(parsed.document.editableMetadataFields).toEqual(buildDocumentEditableMetadataFields(false));
    expect(parsed.document.canChangeFinalStatus).toBe(false);
    expect(parsed.document.canRestoreVersion).toBe(false);
    expect(parsed.document.canShareDocument).toBe(false);
    expect(parsed.document.canRevokeDocumentShare).toBe(false);
    expect(parsed.document.shares[0]).toMatchObject({
      id: "DOC-0008-share-manager",
      recipient: "manager@example.com",
    });
    expect(parsed.document.workflowHistory).toHaveLength(2);
    expect(parsed.document.ocr).toEqual({
      status: "ready",
      textExcerpt: "مصوبات کمیته خرید: پیگیری تامین پمپ‌ها، تکمیل پیوست فنی و ارسال نتیجه برای دبیرخانه تا پایان هفته.",
      language: "fa",
      confidence: 0.91,
      updatedAt: "2026-06-02T09:30:00+03:30",
    });
    expect(parsed.document.canRequestOcr).toBe(false);
    expect(parsed.document.digitalStamps.map((stamp) => stamp.id)).toEqual(["archive-inactive", "archive-legal-hold"]);
    expect(parsed.document.appliedDigitalStamp).toMatchObject({
      id: "archive-inactive",
      archiveState: "inactive",
      reversible: true,
    });
    expect(parsed.document.canApplyDigitalStamp).toBe(false);
    expect(parsed.document.canReverseDigitalStamp).toBe(false);
  });

  it("accepts a newly created draft detail without file versions", () => {
    const detail = buildDocumentDetailFixture("DOC-0042");

    expect(detail).not.toBeNull();
    const parsed = parseDocumentDetail(detail);

    expect(parsed.document.finalStatus).toBe("draft");
    expect(parsed.document.versions).toEqual([]);
    expect(parsed.document.canDownload).toBe(false);
    expect(parsed.document.workflowHistory[0]).toMatchObject({
      fromStatus: null,
      toStatus: "draft",
    });
    expect(parseDocumentsList(buildDocumentsFixture()).documents.some((document) => document.name === "DOC-0042")).toBe(false);
  });

  it("defaults missing workflow history to an empty list", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentWithoutWorkflowHistory: Partial<typeof detail.document> = { ...detail.document };
    delete documentWithoutWorkflowHistory.workflowHistory;

    const parsed = parseDocumentDetail({
      ...detail,
      document: documentWithoutWorkflowHistory,
    });

    expect(parsed.document.workflowHistory).toEqual([]);
  });

  it("defaults missing active shares to an empty list", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentWithoutShares: Partial<typeof detail.document> = { ...detail.document };
    delete documentWithoutShares.shares;

    const parsed = parseDocumentDetail({
      ...detail,
      document: documentWithoutShares,
    });

    expect(parsed.document.shares).toEqual([]);
  });

  it("defaults missing version scan status to not scanned", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const versionWithoutScanStatus = { ...detail.document.versions[0] } as Record<string, unknown>;
    delete versionWithoutScanStatus.scanStatus;

    const parsed = parseDocumentDetail({
      ...detail,
      document: {
        ...detail.document,
        versions: [versionWithoutScanStatus],
      },
    });

    expect(parsed.document.versions[0]?.scanStatus).toBe("not_scanned");
  });

  it("defaults missing OCR metadata to disabled", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentWithoutOcr: Partial<typeof detail.document> = { ...detail.document };
    delete documentWithoutOcr.ocr;

    const parsed = parseDocumentDetail({
      ...detail,
      document: documentWithoutOcr,
    });

    expect(parsed.document.ocr).toEqual({
      status: "disabled",
      textExcerpt: null,
      language: null,
      confidence: null,
      updatedAt: null,
    });
    expect(parsed.document.canRequestOcr).toBe(false);
  });

  it("defaults missing version preview href to null", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const versionWithoutPreviewHref = { ...detail.document.versions[0] } as Record<string, unknown>;
    delete versionWithoutPreviewHref.previewHref;

    const parsed = parseDocumentDetail({
      ...detail,
      document: {
        ...detail.document,
        versions: [versionWithoutPreviewHref],
      },
    });

    expect(parsed.document.versions[0]?.previewHref).toBeNull();
  });

  it("parses ERPNext version scan status from snake_case fields", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const versionPayload = { ...detail.document.versions[0], scan_status: "quarantined" } as Record<string, unknown>;
    delete versionPayload.scanStatus;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...detail.document,
        versions: [versionPayload],
      },
    });

    expect(parsed.document.versions[0]?.scanStatus).toBe("quarantined");
  });

  it("parses ERPNext OCR metadata from snake_case fields", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = {
      ...detail.document,
      can_request_ocr: 1,
      ocr_status: "ready",
      ocr_text_excerpt: "متن استخراج‌شده از فایل اسکن‌شده",
      ocr_language: "fa",
      ocr_confidence: "0.87",
      ocr_updated_at: "2026-06-03T08:30:00+03:30",
    } as Record<string, unknown>;
    delete documentPayload.canRequestOcr;
    delete documentPayload.ocr;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: documentPayload,
    });

    expect(parsed.document.canRequestOcr).toBe(true);
    expect(parsed.document.ocr).toEqual({
      status: "ready",
      textExcerpt: "متن استخراج‌شده از فایل اسکن‌شده",
      language: "fa",
      confidence: 0.87,
      updatedAt: "2026-06-03T08:30:00+03:30",
    });
  });

  it("parses ERPNext digital stamp metadata from snake_case fields", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = {
      ...detail.document,
      can_apply_digital_stamp: 1,
      can_reverse_digital_stamp: 1,
      available_stamps: [
        {
          stamp_id: "archive-inactive",
          title: "مهر انتقال به بایگانی",
          description: "شروع workflow بایگانی",
          target_archive_state: "inactive",
          requires_retention_date: 1,
        },
      ],
      applied_digital_stamp: {
        stamp_id: "archive-inactive",
        title: "مهر انتقال به بایگانی",
        archive_state: "inactive",
        retention_at: "2031-06-02",
        applied_by: "records@example.com",
        applied_at: "2026-06-03T09:10:00+03:30",
        reason: "آماده انتقال به بایگانی",
        reversible: 1,
      },
    } as Record<string, unknown>;
    delete documentPayload.canApplyDigitalStamp;
    delete documentPayload.canReverseDigitalStamp;
    delete documentPayload.digitalStamps;
    delete documentPayload.appliedDigitalStamp;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: documentPayload,
    });

    expect(parsed.document.canApplyDigitalStamp).toBe(true);
    expect(parsed.document.canReverseDigitalStamp).toBe(true);
    expect(parsed.document.digitalStamps).toEqual([
      {
        id: "archive-inactive",
        label: "مهر انتقال به بایگانی",
        description: "شروع workflow بایگانی",
        archiveState: "inactive",
        requiresRetentionDate: true,
      },
    ]);
    expect(parsed.document.appliedDigitalStamp).toEqual({
      id: "archive-inactive",
      label: "مهر انتقال به بایگانی",
      archiveState: "inactive",
      retentionAt: "2031-06-02",
      appliedBy: "records@example.com",
      appliedAt: "2026-06-03T09:10:00+03:30",
      reason: "آماده انتقال به بایگانی",
      reversible: true,
    });
  });

  it("parses ERPNext retention disposal permission from snake_case booleans", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = { ...detail.document } as Record<string, unknown>;
    delete documentPayload.canRequestRetentionDisposal;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...documentPayload,
        can_request_retention_disposal: 1,
      },
    });

    expect(parsed.document.canRequestRetentionDisposal).toBe(true);
  });

  it("parses ERPNext version preview href from snake_case fields", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const versionPayload = { ...detail.document.versions[0], preview_href: "/preview/DOC-0008" } as Record<string, unknown>;
    delete versionPayload.previewHref;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...detail.document,
        versions: [versionPayload],
      },
    });

    expect(parsed.document.versions[0]?.previewHref).toBe("/api/documents/DOC-0008/preview?version=v1.2");
  });

  it("allows version downloads only after clean scan status", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const cleanVersion = detail.document.versions[0];
    const quarantinedVersion = { ...cleanVersion, scanStatus: "quarantined" as const };

    expect(isDocumentVersionDownloadAllowed(cleanVersion, true)).toBe(true);
    expect(isDocumentVersionDownloadAllowed(quarantinedVersion, true)).toBe(false);
    expect(isDocumentVersionDownloadAllowed({ ...cleanVersion, downloadHref: null }, true)).toBe(false);
    expect(isDocumentVersionDownloadAllowed(cleanVersion, false)).toBe(false);
  });

  it("allows version previews only after clean scan status", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const cleanVersion = detail.document.versions[0];
    const quarantinedVersion = { ...cleanVersion, scanStatus: "quarantined" as const };

    expect(isDocumentVersionPreviewAllowed(cleanVersion, true)).toBe(true);
    expect(isDocumentVersionPreviewAllowed(quarantinedVersion, true)).toBe(false);
    expect(isDocumentVersionPreviewAllowed({ ...cleanVersion, previewHref: null }, true)).toBe(false);
    expect(isDocumentVersionPreviewAllowed(cleanVersion, false)).toBe(false);
  });

  it("parses ERPNext detail workflow permissions from snake_case booleans", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = { ...detail.document } as Record<string, unknown>;
    delete documentPayload.canUploadVersion;
    delete documentPayload.canDownload;
    delete documentPayload.canEditMetadata;
    delete documentPayload.canChangeArchiveState;
    delete documentPayload.canChangeFinalStatus;
    delete documentPayload.canRestoreVersion;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...documentPayload,
        can_upload_version: 1,
        can_download: 1,
        can_edit_metadata: 0,
        can_change_archive_state: 1,
        can_change_final_status: 1,
        can_restore_version: 1,
      },
    });

    expect(parsed.document.canUploadVersion).toBe(true);
    expect(parsed.document.canDownload).toBe(true);
    expect(parsed.document.canEditMetadata).toBe(false);
    expect(parsed.document.canChangeArchiveState).toBe(true);
    expect(parsed.document.canChangeFinalStatus).toBe(true);
    expect(parsed.document.canRestoreVersion).toBe(true);
    expect(parsed.document.canShareDocument).toBe(false);
    expect(parsed.document.canRevokeDocumentShare).toBe(false);
  });

  it("parses ERPNext document sharing permissions from snake_case booleans", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = { ...detail.document } as Record<string, unknown>;
    delete documentPayload.canShareDocument;
    delete documentPayload.canRevokeDocumentShare;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...documentPayload,
        can_share_document: 1,
        can_revoke_document_share: 1,
      },
    });

    expect(parsed.document.canShareDocument).toBe(true);
    expect(parsed.document.canRevokeDocumentShare).toBe(true);
  });

  it("parses ERPNext document comment permissions from snake_case booleans", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = { ...detail.document } as Record<string, unknown>;
    delete documentPayload.canCommentDocument;
    delete documentPayload.canResolveDocumentComment;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...documentPayload,
        can_comment_document: 1,
        can_resolve_document_comment: 1,
      },
    });

    expect(parsed.document.canCommentDocument).toBe(true);
    expect(parsed.document.canResolveDocumentComment).toBe(true);
  });

  it("parses ERPNext active share rows from snake_case fields", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = { ...detail.document } as Record<string, unknown>;
    delete documentPayload.shares;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...documentPayload,
        active_shares: [
          {
            name: "SHARE-0001",
            recipient: "manager@example.com",
            shared_by: "dcc@example.com",
            shared_at: "2026-06-03T10:00:00+03:30",
            expires_at: null,
            message: "Review requested.",
          },
        ],
      },
    });

    expect(parsed.document.shares).toEqual([
      {
        id: "SHARE-0001",
        recipient: "manager@example.com",
        sharedBy: "dcc@example.com",
        sharedAt: "2026-06-03T10:00:00+03:30",
        expiresAt: null,
        message: "Review requested.",
      },
    ]);
  });

  it("parses ERPNext document comment rows from snake_case fields", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = { ...detail.document } as Record<string, unknown>;
    delete documentPayload.comments;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...documentPayload,
        document_comments: [
          {
            name: "COMMENT-0001",
            author: "manager@example.com",
            created_at: "2026-06-03T10:00:00+03:30",
            body: "Please check @dcc.",
            mentions: ["dcc"],
            resolved_at: "2026-06-03T11:00:00+03:30",
            resolved_by: "dcc@example.com",
            resolve_reason: "Checked.",
          },
        ],
      },
    });

    expect(parsed.document.comments).toEqual([
      {
        id: "COMMENT-0001",
        author: "manager@example.com",
        createdAt: "2026-06-03T10:00:00+03:30",
        body: "Please check @dcc.",
        mentions: ["dcc"],
        resolvedAt: "2026-06-03T11:00:00+03:30",
        resolvedBy: "dcc@example.com",
        resolveReason: "Checked.",
      },
    ]);
  });

  it("parses ERPNext workflow history rows from snake_case fields", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = { ...detail.document } as Record<string, unknown>;
    delete documentPayload.workflowHistory;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...documentPayload,
        workflow_history: [
          {
            name: "DOC-0008-WF-0002",
            from_status: "draft",
            to_status: "in_review",
            actor: "dcc@example.com",
            at: "2026-05-21T09:25:00+03:30",
            reason: "Metadata completed and sent for review.",
          },
        ],
      },
    });

    expect(parsed.document.workflowHistory).toEqual([
      {
        id: "DOC-0008-WF-0002",
        fromStatus: "draft",
        toStatus: "in_review",
        actor: "dcc@example.com",
        at: "2026-05-21T09:25:00+03:30",
        reason: "Metadata completed and sent for review.",
      },
    ]);
  });

  it("defaults editable metadata fields from the legacy canEditMetadata flag", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentWithoutFieldPermissions: Partial<typeof detail.document> = { ...detail.document };
    delete documentWithoutFieldPermissions.editableMetadataFields;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...documentWithoutFieldPermissions,
        canEditMetadata: true,
      },
    });

    expect(parsed.document.editableMetadataFields).toEqual(buildDocumentEditableMetadataFields(true));
  });

  it("honors ERPNext field-level metadata edit permissions", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const editableMetadataFields = buildDocumentEditableMetadataFields(false, {
      title: true,
      tags: true,
      description: true,
    });

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...detail.document,
        canEditMetadata: true,
        editableMetadataFields,
      },
    });

    expect(parsed.document.editableMetadataFields.title).toBe(true);
    expect(parsed.document.editableMetadataFields.classification).toBe(false);
    expect(hasEditableDocumentMetadataFields(parsed.document.editableMetadataFields)).toBe(true);
    expect(documentMetadataFieldNames).toContain("impactNote");
  });

  it("validates safe upload candidates", () => {
    const result = validateDocumentUploadCandidate({
      documentName: "DOC-0008",
      fileName: "minutes.pdf",
      fileSize: 120_000,
      comment: " نسخه جدید ",
      isFirstVersion: "1",
    });

    expect(result).toMatchObject({ status: "ok", extension: "pdf", comment: "نسخه جدید", isFirstVersion: true });
  });

  it("rejects unsafe upload file extensions", () => {
    const result = validateDocumentUploadCandidate({
      documentName: "DOC-0008",
      fileName: "payload.exe",
      fileSize: 120_000,
    });

    expect(result).toEqual({ status: "error", messageFa: "نوع فایل مجاز نیست." });
  });

  it("rejects upload candidates without an extension", () => {
    const result = validateDocumentUploadCandidate({
      documentName: "DOC-0008",
      fileName: "minutes",
      fileSize: 120_000,
    });

    expect(result).toEqual({ status: "error", messageFa: "نوع فایل مجاز نیست." });
  });

  it("rejects oversized upload candidates before sending to ERPNext", () => {
    const result = validateDocumentUploadCandidate({
      documentName: "DOC-0008",
      fileName: "minutes.pdf",
      fileSize: documentMaxUploadBytes + 1,
    });

    expect(result).toEqual({ status: "error", messageFa: "حجم فایل نباید بیشتر از ۲۵ مگابایت باشد." });
  });

  it("allows only relative or ERPNext-origin download URLs", () => {
    expect(assertSafeDocumentDownloadUrl("/private/files/a.pdf", "https://erp.example.com")).toBe("/private/files/a.pdf");
    expect(assertSafeDocumentDownloadUrl("https://erp.example.com/private/files/a.pdf", "https://erp.example.com")).toBe(
      "https://erp.example.com/private/files/a.pdf",
    );
    expect(assertSafeDocumentDownloadUrl("/api/method/frappe.handler.download_file?file_url=%2Fprivate%2Ffiles%2Fa.pdf", "https://erp.example.com")).toBe(
      "/api/method/frappe.handler.download_file?file_url=%2Fprivate%2Ffiles%2Fa.pdf",
    );
    expect(() => assertSafeDocumentDownloadUrl("//evil.example.com/a.pdf", "https://erp.example.com")).toThrow();
    expect(() => assertSafeDocumentDownloadUrl("https://evil.example.com/a.pdf", "https://erp.example.com")).toThrow();
  });

  it("allows only relative or ERPNext-origin preview URLs", () => {
    expect(assertSafeDocumentPreviewUrl("/private/files/a.pdf", "https://erp.example.com")).toBe("/private/files/a.pdf");
    expect(assertSafeDocumentPreviewUrl("https://erp.example.com/private/files/a.pdf", "https://erp.example.com")).toBe(
      "https://erp.example.com/private/files/a.pdf",
    );
    expect(() => assertSafeDocumentPreviewUrl("//evil.example.com/a.pdf", "https://erp.example.com")).toThrow();
    expect(() => assertSafeDocumentPreviewUrl("https://evil.example.com/a.pdf", "https://erp.example.com")).toThrow();
  });

  it("allows only relative or ERPNext-origin export URLs", () => {
    expect(assertSafeDocumentsExportUrl("/private/files/documents.csv", "https://erp.example.com")).toBe("/private/files/documents.csv");
    expect(assertSafeDocumentsExportUrl("https://erp.example.com/private/files/documents.csv", "https://erp.example.com")).toBe(
      "https://erp.example.com/private/files/documents.csv",
    );
    expect(() => assertSafeDocumentsExportUrl("//evil.example.com/documents.csv", "https://erp.example.com")).toThrow();
    expect(() => assertSafeDocumentsExportUrl("https://evil.example.com/documents.csv", "https://erp.example.com")).toThrow();
  });

  it("proxies document files with only safe browser headers", () => {
    const upstream = new Headers({
      "content-type": "application/pdf",
      "content-length": "120",
      "content-disposition": 'attachment; filename="doc.pdf"',
      "set-cookie": "sid=leak",
      authorization: "token secret",
    });
    const headers = buildDocumentProxyHeaders(upstream);

    expect(buildDocumentFileRequestHeaders("sid-123").get("Cookie")).toBe("sid=sid-123");
    expect(headers.get("Content-Type")).toBe("application/pdf");
    expect(headers.get("Content-Length")).toBe("120");
    expect(headers.get("Content-Disposition")).toBe('attachment; filename="doc.pdf"');
    expect(headers.get("Set-Cookie")).toBeNull();
    expect(headers.get("Authorization")).toBeNull();
    expect(headers.get("Cache-Control")).toBe("no-store");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");

    const fallbackHeaders = buildDocumentProxyHeaders(new Headers());
    expect(fallbackHeaders.get("Content-Type")).toBe("application/octet-stream");
    expect(fallbackHeaders.get("Cache-Control")).toBe("no-store");
  });

  it("proxies document previews only for safe inline content types", () => {
    const upstream = new Headers({
      "content-type": "application/pdf; charset=utf-8",
      "content-length": "120",
      "content-disposition": 'attachment; filename="doc.pdf"',
      "set-cookie": "sid=leak",
      authorization: "token secret",
    });
    const headers = buildDocumentPreviewProxyHeaders(upstream);

    expect(isDocumentPreviewContentTypeAllowed("image/png")).toBe(true);
    expect(isDocumentPreviewContentTypeAllowed("application/vnd.openxmlformats-officedocument.wordprocessingml.document")).toBe(false);
    expect(headers.get("Content-Type")).toBe("application/pdf");
    expect(headers.get("Content-Length")).toBe("120");
    expect(headers.get("Content-Disposition")).toBe("inline");
    expect(headers.get("Set-Cookie")).toBeNull();
    expect(headers.get("Authorization")).toBeNull();
    expect(headers.get("Cache-Control")).toBe("no-store");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(() => buildDocumentPreviewProxyHeaders(new Headers({ "content-type": "text/html" }))).toThrow();
  });

  it("maps ERPNext permission errors to safe document route behavior", () => {
    const permissionError = new FrappeRequestError({
      status: 403,
      message: "PermissionError",
      userMessageFa: "شما به این عملیات در ERPNext دسترسی ندارید.",
    });
    const missingError = new FrappeRequestError({
      status: 404,
      message: "Not Found",
      userMessageFa: "رکورد مورد نظر در ERPNext پیدا نشد یا به آن دسترسی ندارید.",
    });
    const expiredSessionError = new FrappeRequestError({
      status: 401,
      message: "Unauthorized",
      userMessageFa: "نشست ERPNext منقضی شده است. دوباره وارد سامانه شوید.",
    });

    expect(resolveDocumentDownloadRouteError(permissionError)).toEqual({ status: 404, body: { error: "not_found" } });
    expect(resolveDocumentDownloadRouteError(missingError)).toEqual({ status: 404, body: { error: "not_found" } });
    expect(resolveDocumentDownloadRouteError(expiredSessionError)).toEqual({ status: 401, body: { error: "login_required" } });
    expect(resolveDocumentDownloadRouteError(new Error("network"))).toEqual({ status: 502, body: { error: "download_unavailable" } });
    expect(resolveDocumentPreviewRouteError(permissionError)).toEqual({ status: 404, body: { error: "not_found" } });
    expect(resolveDocumentPreviewRouteError(expiredSessionError)).toEqual({ status: 401, body: { error: "login_required" } });
    expect(resolveDocumentPreviewRouteError(new Error("network"))).toEqual({ status: 502, body: { error: "preview_unavailable" } });
  });

  it("validates metadata edits and normalizes tags", () => {
    const result = validateDocumentMetadataInput({
      documentName: "DOC-0008",
      title: "صورتجلسه کمیته خرید",
      category: "meeting",
      owner: "دبیرخانه",
      department: "واحد اداری",
      project: "",
      folder: "جلسات / خرید",
      classification: "داخلی",
      tagsText: "جلسه، خرید, جلسه\nمصوبه",
      description: "توضیح مستند",
      relatedRecord: "MEET-0004",
      impactNote: " ",
    });

    expect(result).toMatchObject({
      status: "ok",
      tags: ["جلسه", "خرید", "مصوبه"],
      project: null,
      impactNote: null,
    });
  });

  it("rejects incomplete metadata edits", () => {
    const result = validateDocumentMetadataInput({
      documentName: "DOC-0008",
      title: "",
      category: "meeting",
    });

    expect(result).toEqual({ status: "error", messageFa: "عنوان مستند الزامی است." });
  });

  it("rejects oversized metadata edits before sending to ERPNext", () => {
    const result = validateDocumentMetadataInput({
      documentName: "DOC-0008",
      title: "صورتجلسه کمیته خرید",
      category: "meeting",
      owner: "دبیرخانه",
      department: "واحد اداری",
      folder: "جلسات / خرید",
      classification: "داخلی",
      tagsText: "جلسه",
      description: "x".repeat(2_001),
    });

    expect(result).toEqual({ status: "error", messageFa: "طول توضیحات فراداده بیش از حد مجاز است." });
  });

  it("rejects metadata edits with too many tags", () => {
    const result = validateDocumentMetadataInput({
      documentName: "DOC-0008",
      title: "صورتجلسه کمیته خرید",
      category: "meeting",
      owner: "دبیرخانه",
      department: "واحد اداری",
      folder: "جلسات / خرید",
      classification: "داخلی",
      tagsText: Array.from({ length: 21 }, (_, index) => `tag-${index}`).join(","),
      description: "توضیح مستند",
    });

    expect(result).toEqual({ status: "error", messageFa: "برچسب‌های مستند بیش از حد مجاز هستند." });
  });

  it("rejects metadata edits with overlong tags", () => {
    const result = validateDocumentMetadataInput({
      documentName: "DOC-0008",
      title: "صورتجلسه کمیته خرید",
      category: "meeting",
      owner: "دبیرخانه",
      department: "واحد اداری",
      folder: "جلسات / خرید",
      classification: "داخلی",
      tagsText: "x".repeat(51),
      description: "توضیح مستند",
    });

    expect(result).toEqual({ status: "error", messageFa: "برچسب‌های مستند بیش از حد مجاز هستند." });
  });

  it("keeps the ERPNext method contract explicit", () => {
    const metadata = validateDocumentMetadataInput({
      documentName: "DOC-0008",
      title: "صورتجلسه کمیته خرید",
      category: "meeting",
      owner: "دبیرخانه",
      department: "واحد اداری",
      folder: "جلسات / خرید",
      classification: "داخلی",
      tagsText: "جلسه،خرید",
      description: "توضیح مستند",
      relatedRecord: "MEET-0004",
    });

    expect(documentsFrappeMethods).toEqual({
      listDocuments: "pksp_erp.api.documents.list_documents",
      getDocumentDetail: "pksp_erp.api.documents.get_document_detail",
      exportDocuments: "pksp_erp.api.documents.export_documents",
      uploadVersion: "pksp_erp.api.documents.upload_version",
      getDownloadUrl: "pksp_erp.api.documents.get_download_url",
      getPreviewUrl: "pksp_erp.api.documents.get_preview_url",
      recordDownloadAudit: "pksp_erp.api.documents.record_download_audit",
      shareDocument: "pksp_erp.api.documents.share_document",
      revokeDocumentShare: "pksp_erp.api.documents.revoke_document_share",
      createFolder: "pksp_erp.api.documents.create_folder",
      renameFolder: "pksp_erp.api.documents.rename_folder",
      deleteFolder: "pksp_erp.api.documents.delete_folder",
      createCustomView: "pksp_erp.api.documents.create_custom_view",
      updateCustomView: "pksp_erp.api.documents.update_custom_view",
      deleteCustomView: "pksp_erp.api.documents.delete_custom_view",
      createDocument: "pksp_erp.api.documents.create_document",
      batchUpload: "pksp_erp.api.documents.batch_upload",
      updateMetadata: "pksp_erp.api.documents.update_metadata",
      updateArchiveState: "pksp_erp.api.documents.update_archive_state",
      updateFinalStatus: "pksp_erp.api.documents.update_final_status",
      restoreVersion: "pksp_erp.api.documents.restore_version",
      bulkUpdateArchiveState: "pksp_erp.api.documents.bulk_update_archive_state",
      bulkUpdateTags: "pksp_erp.api.documents.bulk_update_tags",
      addComment: "pksp_erp.api.documents.add_comment",
      resolveComment: "pksp_erp.api.documents.resolve_comment",
      requestOcr: "pksp_erp.api.documents.request_ocr",
      applyDigitalStamp: "pksp_erp.api.documents.apply_digital_stamp",
      reverseDigitalStamp: "pksp_erp.api.documents.reverse_digital_stamp",
      createClassification: "pksp_erp.api.documents.create_classification",
      updateClassification: "pksp_erp.api.documents.update_classification",
      deleteClassification: "pksp_erp.api.documents.delete_classification",
      createFormTemplate: "pksp_erp.api.documents.create_form_template",
      updateFormTemplate: "pksp_erp.api.documents.update_form_template",
      retireFormTemplate: "pksp_erp.api.documents.retire_form_template",
      requestRetentionDisposal: "pksp_erp.api.documents.request_retention_disposal",
    });
    expect(buildDocumentDetailPayload("DOC-0008")).toEqual({ name: "DOC-0008" });
    expect(buildDocumentsListPayload({ view: "purchase-review", tag: "خرید", sortBy: "updatedAt", sortDir: "desc" })).toEqual({
      view: "purchase-review",
      tag: "خرید",
      sortBy: "updatedAt",
      sortDir: "desc",
    });
    expect(
      buildDocumentsExportPayload({
        filters: {
          view: "purchase-review",
          archiveState: "active",
          folder: "جلسات / خرید",
          tag: "خرید",
          classification: "داخلی",
          retentionFrom: "2031-06-02",
          sortBy: "updatedAt",
          sortDir: "desc",
        },
        format: "package",
        names: ["DOC-0008"],
      }),
    ).toEqual({
      filters: {
        view: "purchase-review",
        archiveState: "active",
        folder: "جلسات / خرید",
        tag: "خرید",
        classification: "داخلی",
        retentionFrom: "2031-06-02",
        sortBy: "updatedAt",
        sortDir: "desc",
      },
      format: "package",
      names: ["DOC-0008"],
    });
    expect(buildDocumentDownloadPayload({ name: "DOC-0008", version: "v1.2" })).toEqual({ name: "DOC-0008", version: "v1.2" });
    expect(buildDocumentPreviewPayload({ name: "DOC-0008", version: "v1.2" })).toEqual({ name: "DOC-0008", version: "v1.2" });
    expect(buildDocumentDownloadAuditPayload({ name: "DOC-0008", version: "v1.2" })).toEqual({ name: "DOC-0008", version: "v1.2" });
    expect(
      buildDocumentCustomViewCreatePayload({
        status: "ok",
        label: "بازبینی خرید",
        description: null,
        filters: { tag: "خرید" },
        isShared: true,
      }),
    ).toEqual({
      label: "بازبینی خرید",
      description: null,
      filters: { tag: "خرید" },
      is_shared: true,
    });
    expect(
      buildDocumentCustomViewUpdatePayload({
        status: "ok",
        viewId: "purchase-review",
        label: "بازبینی خرید",
        description: "مصوبه‌های خرید",
        filters: { tag: "خرید", sortBy: "updatedAt", sortDir: "desc" },
        isShared: false,
        reason: "اصلاح فیلترها",
      }),
    ).toEqual({
      view_id: "purchase-review",
      label: "بازبینی خرید",
      description: "مصوبه‌های خرید",
      filters: { tag: "خرید", sortBy: "updatedAt", sortDir: "desc" },
      is_shared: false,
      reason: "اصلاح فیلترها",
    });
    expect(buildDocumentCustomViewDeletePayload({ status: "ok", viewId: "purchase-review", reason: "نمای تکراری" })).toEqual({
      view_id: "purchase-review",
      reason: "نمای تکراری",
    });
    expect(
      buildDocumentFormTemplateCreatePayload({
        status: "ok",
        label: "فرم صورتجلسه کمیته خرید",
        description: "ثبت مصوبه‌ها",
        category: "meeting",
        version: "v1.1",
        templateStatus: "active",
        sections: [
          {
            id: "approval-items",
            label: "مصوبه‌ها",
            fields: [
              {
                id: "approval-summary",
                label: "خلاصه مصوبه",
                type: "textarea",
                required: true,
                validation: "max:2000",
                options: [],
                visibilityRule: null,
              },
            ],
          },
        ],
      }),
    ).toEqual({
      template: {
        label: "فرم صورتجلسه کمیته خرید",
        description: "ثبت مصوبه‌ها",
        category: "meeting",
        version: "v1.1",
        status: "active",
        sections: [
          {
            section_id: "approval-items",
            label: "مصوبه‌ها",
            fields: [
              {
                field_id: "approval-summary",
                label: "خلاصه مصوبه",
                field_type: "textarea",
                required: true,
                validation: "max:2000",
                options: [],
                visibility_rule: null,
              },
            ],
          },
        ],
      },
    });
    expect(
      buildDocumentFormTemplateUpdatePayload({
        status: "ok",
        templateId: "purchase-committee-minutes",
        label: "فرم صورتجلسه کمیته خرید",
        description: null,
        category: "meeting",
        version: "v1.2",
        templateStatus: "draft",
        reason: "اصلاح فیلدها",
        sections: [
          {
            id: "approval-items",
            label: "مصوبه‌ها",
            fields: [
              {
                id: "approval-summary",
                label: "خلاصه مصوبه",
                type: "textarea",
                required: false,
                validation: null,
                options: [],
                visibilityRule: null,
              },
            ],
          },
        ],
      }),
    ).toEqual({
      template_id: "purchase-committee-minutes",
      template: {
        label: "فرم صورتجلسه کمیته خرید",
        description: null,
        category: "meeting",
        version: "v1.2",
        status: "draft",
        sections: [
          {
            section_id: "approval-items",
            label: "مصوبه‌ها",
            fields: [
              {
                field_id: "approval-summary",
                label: "خلاصه مصوبه",
                field_type: "textarea",
                required: false,
                validation: null,
                options: [],
                visibility_rule: null,
              },
            ],
          },
        ],
      },
      reason: "اصلاح فیلدها",
    });
    expect(buildDocumentFormTemplateRetirePayload({ status: "ok", templateId: "purchase-committee-minutes", reason: "نسخه جدید جایگزین شد" })).toEqual({
      template_id: "purchase-committee-minutes",
      reason: "نسخه جدید جایگزین شد",
    });
    expect(buildDocumentFolderCreatePayload({ status: "ok", folderPath: "جلسات / خرید" })).toEqual({ path: "جلسات / خرید" });
    expect(
      buildDocumentFolderRenamePayload({
        status: "ok",
        folderPath: "جلسات / خرید",
        newFolderPath: "جلسات / کمیته خرید",
        reason: "اصلاح ساختار",
      }),
    ).toEqual({
      path: "جلسات / خرید",
      new_path: "جلسات / کمیته خرید",
      reason: "اصلاح ساختار",
    });
    expect(buildDocumentFolderDeletePayload({ status: "ok", folderPath: "مالی / پرداخت‌ها", reason: "پوشه خالی است" })).toEqual({
      path: "مالی / پرداخت‌ها",
      reason: "پوشه خالی است",
    });
    expect(
      buildDocumentClassificationCreatePayload({
        status: "ok",
        label: "داخلی",
        scheme: "subject",
        description: null,
      }),
    ).toEqual({
      label: "داخلی",
      scheme: "subject",
      description: null,
    });
    expect(
      buildDocumentClassificationUpdatePayload({
        status: "ok",
        classificationId: "CLS-001",
        label: "محرمانه داخلی",
        scheme: "composite",
        description: "اسناد محدود داخلی",
        reason: "اصلاح طرح",
      }),
    ).toEqual({
      classification_id: "CLS-001",
      label: "محرمانه داخلی",
      scheme: "composite",
      description: "اسناد محدود داخلی",
      reason: "اصلاح طرح",
    });
    expect(buildDocumentClassificationDeletePayload({ status: "ok", classificationId: "CLS-001", reason: "بدون استفاده" })).toEqual({
      classification_id: "CLS-001",
      reason: "بدون استفاده",
    });
    expect(
      buildDocumentSharePayload({
        status: "ok",
        documentName: "DOC-0008",
        recipient: "manager@example.com",
        expiresAt: "2031-06-02",
        message: "برای بازبینی",
      }),
    ).toEqual({
      name: "DOC-0008",
      recipient: "manager@example.com",
      expires_at: "2031-06-02",
      message: "برای بازبینی",
    });
    expect(
      buildDocumentShareRevokePayload({
        status: "ok",
        documentName: "DOC-0008",
        shareId: "DOC-0008-share-manager",
        reason: "لغو دسترسی",
      }),
    ).toEqual({
      name: "DOC-0008",
      share_id: "DOC-0008-share-manager",
      reason: "لغو دسترسی",
    });
    expect(
      buildDocumentCommentCreatePayload({
        status: "ok",
        documentName: "DOC-0008",
        body: "لطفا @secretariat بررسی کند.",
        mentions: ["secretariat"],
      }),
    ).toEqual({
      name: "DOC-0008",
      body: "لطفا @secretariat بررسی کند.",
      mentions: ["secretariat"],
    });
    expect(
      buildDocumentCommentResolvePayload({
        status: "ok",
        documentName: "DOC-0008",
        commentId: "DOC-0008-comment-open",
        reason: "اصلاح شد",
      }),
    ).toEqual({
      name: "DOC-0008",
      comment_id: "DOC-0008-comment-open",
      reason: "اصلاح شد",
    });
    expect(
      buildDocumentOcrRequestPayload({
        status: "ok",
        documentName: "DOC-0008",
        reason: "پردازش متن اسکن",
      }),
    ).toEqual({
      name: "DOC-0008",
      reason: "پردازش متن اسکن",
    });
    expect(
      buildDocumentDigitalStampApplyPayload({
        status: "ok",
        documentName: "DOC-0008",
        stampId: "archive-inactive",
        retentionAt: "2031-06-02",
        reason: "آماده انتقال به بایگانی",
      }),
    ).toEqual({
      name: "DOC-0008",
      stamp_id: "archive-inactive",
      retention_at: "2031-06-02",
      reason: "آماده انتقال به بایگانی",
    });
    expect(
      buildDocumentDigitalStampReversePayload({
        status: "ok",
        documentName: "DOC-0008",
        stampId: "archive-inactive",
        reason: "ثبت اشتباه مهر",
      }),
    ).toEqual({
      name: "DOC-0008",
      stamp_id: "archive-inactive",
      reason: "ثبت اشتباه مهر",
    });
    expect(
      buildDocumentArchiveStatePayload({
        status: "ok",
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه فعال",
      }),
    ).toEqual({
      name: "DOC-0008",
      archive_state: "inactive",
      retention_at: "2031-06-02",
      reason: "پایان چرخه فعال",
    });
    expect(
      buildDocumentsArchiveStatePayload({
        status: "ok",
        documentNames: ["DOC-0008", "DOC-0012"],
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه گروهی",
      }),
    ).toEqual({
      names: ["DOC-0008", "DOC-0012"],
      archive_state: "inactive",
      retention_at: "2031-06-02",
      reason: "پایان چرخه گروهی",
    });
    expect(
      buildDocumentRetentionDisposalPayload({
        status: "ok",
        documentName: "DOC-0008",
        archiveState: "inactive",
        retentionAt: "2031-06-02",
        reason: "پایان چرخه نگهداری",
      }),
    ).toEqual({
      name: "DOC-0008",
      archive_state: "inactive",
      retention_at: "2031-06-02",
      reason: "پایان چرخه نگهداری",
    });
    expect(
      buildDocumentsTagsPayload({
        status: "ok",
        documentNames: ["DOC-0008", "DOC-0012"],
        mode: "add",
        tags: ["خرید", "مصوبه"],
        reason: "دسته‌بندی گروهی",
      }),
    ).toEqual({
      names: ["DOC-0008", "DOC-0012"],
      mode: "add",
      tags: ["خرید", "مصوبه"],
      reason: "دسته‌بندی گروهی",
    });
    expect(
      buildDocumentFinalStatusPayload({
        status: "ok",
        documentName: "DOC-0008",
        finalStatus: "final",
        reason: "تصویب نسخه نهایی",
      }),
    ).toEqual({
      name: "DOC-0008",
      final_status: "final",
      reason: "تصویب نسخه نهایی",
    });
    expect(
      buildDocumentVersionRestorePayload({
        status: "ok",
        documentName: "DOC-0008",
        versionId: "DOC-0008-previous",
        versionLabel: "v1.0",
        reason: "بازگشت به نسخه پایدار",
      }),
    ).toEqual({
      name: "DOC-0008",
      version_id: "DOC-0008-previous",
      version: "v1.0",
      reason: "بازگشت به نسخه پایدار",
    });
    expect(
      buildDocumentCreatePayload({
        status: "ok",
        title: "سند کنترل کیفیت",
        category: "policy",
        owner: "تضمین کیفیت",
        department: "کیفیت",
        project: null,
        folder: "دستورالعمل‌ها",
        classification: "داخلی",
        tags: ["کیفیت"],
        description: "ایجاد سند جدید",
        relatedRecord: null,
        impactNote: null,
        initialFinalStatus: "draft",
        initialArchiveState: "active",
      }),
    ).toEqual({
      metadata: {
        title: "سند کنترل کیفیت",
        category: "policy",
        owner: "تضمین کیفیت",
        department: "کیفیت",
        project: null,
        folder: "دستورالعمل‌ها",
        classification: "داخلی",
        tags: ["کیفیت"],
        description: "ایجاد سند جدید",
        related_record: null,
        impact_note: null,
        final_status: "draft",
        archive_state: "active",
      },
    });
    expect(
      buildDocumentBatchUploadMetadataPayload({
        status: "ok",
        titlePrefix: "اسکن کمیته خرید",
        namingMode: "file_name",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        project: null,
        folder: "جلسات / خرید",
        classification: "داخلی",
        tags: ["اسکن", "خرید"],
        description: "ورود گروهی اسکن‌ها",
        relatedRecord: "MEET-0004",
        impactNote: null,
        reason: "ثبت اسکن‌های دریافتی",
        files: [
          { fileName: "scan-001.pdf", fileSize: 1024, extension: "pdf" },
          { fileName: "scan-002.jpg", fileSize: 2048, extension: "jpg" },
        ],
      }),
    ).toEqual({
      title_prefix: "اسکن کمیته خرید",
      naming_mode: "file_name",
      metadata: {
        title: "اسکن کمیته خرید",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        project: null,
        folder: "جلسات / خرید",
        classification: "داخلی",
        tags: ["اسکن", "خرید"],
        description: "ورود گروهی اسکن‌ها",
        related_record: "MEET-0004",
        impact_note: null,
        final_status: "draft",
        archive_state: "active",
      },
      reason: "ثبت اسکن‌های دریافتی",
      files: [
        { file_name: "scan-001.pdf", file_size: 1024, extension: "pdf" },
        { file_name: "scan-002.jpg", file_size: 2048, extension: "jpg" },
      ],
    });
    expect(metadata.status === "ok" ? buildDocumentMetadataPayload(metadata) : null).toEqual({
      name: "DOC-0008",
      metadata: {
        title: "صورتجلسه کمیته خرید",
        category: "meeting",
        owner: "دبیرخانه",
        department: "واحد اداری",
        project: null,
        folder: "جلسات / خرید",
        classification: "داخلی",
        tags: ["جلسه", "خرید"],
        description: "توضیح مستند",
        related_record: "MEET-0004",
        impact_note: null,
      },
    });
  });

  it("defaults missing co-editing fields to versioned upload fallback", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentWithoutCoEditing: Partial<typeof detail.document> = { ...detail.document };
    delete documentWithoutCoEditing.coEditing;

    const parsed = parseDocumentDetail({
      ...detail,
      document: documentWithoutCoEditing,
    });

    expect(parsed.document.coEditing).toEqual({
      status: "versioned_upload",
      provider: null,
      sessionId: null,
      activeEditors: [],
      lockedBy: null,
      lockedAt: null,
      launchHref: null,
      message: null,
    });
  });

  it("parses ERPNext co-editing metadata from snake_case fields", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = {
      ...detail.document,
      co_editing_status: "active_session",
      co_editing_provider: "collab-provider",
      co_editing_session_id: "sess-001",
      active_editors: [
        { name: "dcc@example.com", joined_at: "2026-06-03T10:00:00+03:30" },
      ],
      locked_by: "manager@example.com",
      locked_at: "2026-06-03T09:30:00+03:30",
      launch_href: "https://erp.example.com/collab/sess-001",
      message_fa: "نشست ویرایش همزمان فعال است.",
    } as Record<string, unknown>;
    delete documentPayload.coEditing;

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: documentPayload,
    });

    expect(parsed.document.coEditing).toEqual({
      status: "active_session",
      provider: "collab-provider",
      sessionId: "sess-001",
      activeEditors: [{ name: "dcc@example.com", joinedAt: "2026-06-03T10:00:00+03:30" }],
      lockedBy: "manager@example.com",
      lockedAt: "2026-06-03T09:30:00+03:30",
      launchHref: "https://erp.example.com/collab/sess-001",
      message: "نشست ویرایش همزمان فعال است.",
    });
  });

  it("parses ERPNext co-editing with camelCase fallback", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }
    const documentPayload = {
      ...detail.document,
      coEditing: {
        status: "available",
        provider: "erpnext-collab",
        sessionId: "sess-002",
        activeEditors: [{ name: "editor@example.com", joinedAt: "2026-06-03T11:00:00+03:30" }],
        lockedBy: null,
        lockedAt: null,
        launchHref: "/api/collab/sess-002",
        message: "ویرایش همزمان آماده است.",
      },
    };

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: documentPayload,
    });

    expect(parsed.document.coEditing).toEqual({
      status: "available",
      provider: "erpnext-collab",
      sessionId: "sess-002",
      activeEditors: [{ name: "editor@example.com", joinedAt: "2026-06-03T11:00:00+03:30" }],
      lockedBy: null,
      lockedAt: null,
      launchHref: "/api/collab/sess-002",
      message: "ویرایش همزمان آماده است.",
    });
  });

  it("drops unsafe co-editing launch links from ERPNext payloads", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");
    if (!detail) {
      throw new Error("fixture detail is required");
    }

    const parsed = parseDocumentDetail({
      ...detail,
      source: "erpnext",
      document: {
        ...detail.document,
        coEditing: {
          status: "available",
          provider: "erpnext-collab",
          sessionId: "sess-003",
          activeEditors: [],
          lockedBy: null,
          lockedAt: null,
          launchHref: "javascript:alert(1)",
          message: null,
        },
      },
    });

    expect(parsed.document.coEditing.launchHref).toBeNull();
  });

  it("labels fixture co-editing as versioned upload fallback", () => {
    const detail = buildDocumentDetailFixture("DOC-0008");

    expect(detail).not.toBeNull();
    const parsed = parseDocumentDetail(detail);

    expect(parsed.document.coEditing.status).toBe("versioned_upload");
    expect(parsed.document.coEditing.provider).toBeNull();
    expect(parsed.document.coEditing.launchHref).toBeNull();
  });

  it("labels unsupported file co-editing correctly in fixtures", () => {
    const detail = buildDocumentDetailFixture("DOC-0012");

    expect(detail).not.toBeNull();
    const parsed = parseDocumentDetail(detail);

    expect(parsed.document.coEditing.status).toBe("unsupported_file");
    expect(parsed.document.coEditing.message).toContain("پشتیبانی نمی‌شود");
  });
});
