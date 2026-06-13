import { z } from "zod";
import { normalizeDigits } from "@/lib/jalali/normalize-digits";

export const documentCategorySchema = z.enum(["contract", "technical", "financial", "meeting", "correspondence", "policy"]);
export const documentFinalStatusSchema = z.enum(["draft", "in_review", "final", "obsolete"]);
export const documentArchiveStateSchema = z.enum(["active", "semi_active", "inactive", "legal_hold"]);
export const documentFileScanStatusSchema = z.enum(["not_scanned", "pending", "clean", "quarantined", "failed"]);
export const documentOcrStatusSchema = z.enum(["disabled", "not_requested", "pending", "ready", "failed", "manual_required"]);
export const documentSortFieldSchema = z.enum([
  "name",
  "title",
  "category",
  "owner",
  "version",
  "finalStatus",
  "archiveState",
  "retentionAt",
  "updatedAt",
]);
export const documentSortDirectionSchema = z.enum(["asc", "desc"]);
export const documentsExportFormatSchema = z.enum(["csv", "package"]);
export const documentBulkTagModeSchema = z.enum(["replace", "add", "remove"]);
export const documentBatchNamingModeSchema = z.enum(["file_name", "sequence"]);
export const documentFormTemplateStatusSchema = z.enum(["draft", "active", "retired"]);
export const documentCoEditingStatusSchema = z.enum([
  "versioned_upload",
  "not_configured",
  "available",
  "active_session",
  "locked",
  "unsupported_file",
]);
export const documentCoEditingEditorSchema = z.object({
  name: z.string(),
  joinedAt: z.string().nullable().default(null),
});
export const documentCoEditingSchema = z.preprocess(
  normalizeDocumentCoEditingInput,
  z.object({
    status: documentCoEditingStatusSchema.default("versioned_upload"),
    provider: z.string().nullable().default(null),
    sessionId: z.string().nullable().default(null),
    activeEditors: z.array(documentCoEditingEditorSchema).default([]),
    lockedBy: z.string().nullable().default(null),
    lockedAt: z.string().nullable().default(null),
    launchHref: z.preprocess(normalizeCoEditingLaunchHref, z.string().nullable().default(null)),
    message: z.string().nullable().default(null),
  }),
);
export const documentFormTemplateFieldTypeSchema = z.enum([
  "text",
  "textarea",
  "number",
  "date",
  "select",
  "checkbox",
  "file",
  "user",
  "department",
  "project",
]);
export const documentClassificationSchemeSchema = z.enum([
  "alphabetic",
  "numeric",
  "geographic",
  "temporal",
  "subject",
  "composite",
]);
export const documentAllowedExtensions = ["pdf", "doc", "docx", "xls", "xlsx", "png", "jpg", "jpeg"] as const;
export const documentMaxUploadBytes = 25 * 1024 * 1024;
export const documentMaxBatchUploadFiles = 20;
export const documentMaxBatchUploadBytes = 250 * 1024 * 1024;
const documentCustomViewIdPattern = /^[A-Za-z0-9_.-]+$/;
const documentFormTemplateIdPattern = /^[A-Za-z0-9_.-]+$/;
const documentFormTemplateMaxOptions = 20;
const documentFormTemplateMaxOptionLength = 80;
const capabilityBooleanSchema = z.preprocess((value) => {
  if (typeof value === "number" && (value === 0 || value === 1)) {
    return Boolean(value);
  }

  return value;
}, z.boolean().default(false));
export const documentListCapabilitiesSchema = z
  .object({
    canDownload: capabilityBooleanSchema,
    canExport: capabilityBooleanSchema,
    canChangeArchiveState: capabilityBooleanSchema,
    canUpdateTags: capabilityBooleanSchema,
  })
  .default({
    canDownload: false,
    canExport: false,
    canChangeArchiveState: false,
    canUpdateTags: false,
  });
export const documentMetadataFieldNames = [
  "title",
  "category",
  "owner",
  "department",
  "project",
  "folder",
  "classification",
  "tags",
  "description",
  "relatedRecord",
  "impactNote",
] as const;
const documentMetadataMaxTextLength = 240;
const documentMetadataMaxLongTextLength = 2_000;
const documentMetadataMaxTags = 20;
const documentMetadataMaxTagLength = 50;

const pkspDocumentBaseSchema = z.object({
  name: z.string(),
  title: z.string(),
  category: documentCategorySchema,
  owner: z.string(),
  department: z.string(),
  project: z.string().nullable(),
  folder: z.string(),
  classification: z.string(),
  tags: z.array(z.string()),
  finalStatus: documentFinalStatusSchema,
  archiveState: documentArchiveStateSchema,
  version: z.string(),
  fileType: z.string(),
  fileSizeLabel: z.string(),
  updatedAt: z.string(),
  retentionAt: z.string().nullable(),
  href: z.string(),
  capabilities: documentListCapabilitiesSchema,
});

export const pkspDocumentSchema = z.preprocess(normalizeDocumentCapabilityInput, pkspDocumentBaseSchema);
export const documentFolderSchema = z.preprocess(
  normalizeDocumentFolderInput,
  z.object({
    path: z.string(),
    label: z.string(),
    documentCount: z.coerce.number().int().nonnegative().default(0),
  }),
);
export const documentTagSummarySchema = z.preprocess(
  normalizeDocumentTagSummaryInput,
  z.object({
    label: z.string(),
    documentCount: z.coerce.number().int().nonnegative().default(0),
  }),
);
export const documentClassificationSummarySchema = z.preprocess(
  normalizeDocumentClassificationSummaryInput,
  z.object({
    id: z.string(),
    label: z.string(),
    scheme: documentClassificationSchemeSchema.default("subject"),
    documentCount: z.coerce.number().int().nonnegative().default(0),
  }),
);
export const documentsListFiltersSchema = z.object({
  view: z.string().optional(),
  category: documentCategorySchema.optional(),
  archiveState: documentArchiveStateSchema.optional(),
  owner: z.string().optional(),
  folder: z.string().optional(),
  tag: z.string().optional(),
  classification: z.string().optional(),
  query: z.string().optional(),
  retentionFrom: z.string().optional(),
  retentionTo: z.string().optional(),
  sortBy: documentSortFieldSchema.optional(),
  sortDir: documentSortDirectionSchema.optional(),
});
export type DocumentsListFilters = z.infer<typeof documentsListFiltersSchema>;
export const documentCustomViewSchema = z.preprocess(
  normalizeDocumentCustomViewInput,
  z.object({
    id: z.string(),
    label: z.string(),
    description: z.string().optional(),
    filters: documentsListFiltersSchema.default({}),
    documentCount: z.coerce.number().int().nonnegative().default(0),
    isDefault: capabilityBooleanSchema,
    isShared: capabilityBooleanSchema,
  }),
);
export const documentFormTemplateFieldSchema = z.preprocess(
  normalizeDocumentFormTemplateFieldInput,
  z.object({
    id: z.string(),
    label: z.string(),
    type: documentFormTemplateFieldTypeSchema.default("text"),
    required: capabilityBooleanSchema,
    validation: z.string().nullable().default(null),
    options: z.array(z.string()).default([]),
    visibilityRule: z.string().nullable().default(null),
  }),
);
export const documentFormTemplateSectionSchema = z.preprocess(
  normalizeDocumentFormTemplateSectionInput,
  z.object({
    id: z.string(),
    label: z.string(),
    fields: z.array(documentFormTemplateFieldSchema).default([]),
  }),
);
export const documentFormTemplateSchema = z.preprocess(
  normalizeDocumentFormTemplateInput,
  z.object({
    id: z.string(),
    label: z.string(),
    description: z.string().nullable().default(null),
    category: documentCategorySchema.nullable().default(null),
    version: z.string(),
    status: documentFormTemplateStatusSchema.default("draft"),
    sections: z.array(documentFormTemplateSectionSchema).default([]),
    updatedAt: z.string().nullable().default(null),
    documentCount: z.coerce.number().int().nonnegative().default(0),
  }),
);

export const documentsListSchema = z.preprocess(
  normalizeDocumentsListInput,
  z.object({
    source: z.enum(["erpnext", "fixture"]),
    generatedAt: z.string(),
    filters: documentsListFiltersSchema,
    canManageFolders: capabilityBooleanSchema,
    canManageCustomViews: capabilityBooleanSchema,
    canManageClassifications: capabilityBooleanSchema,
    canManageFormTemplates: capabilityBooleanSchema,
    canBatchUpload: capabilityBooleanSchema,
    customViews: z.array(documentCustomViewSchema).default([]),
    formTemplates: z.array(documentFormTemplateSchema).default([]),
    folders: z.array(documentFolderSchema).default([]),
    tags: z.array(documentTagSummarySchema).default([]),
    classifications: z.array(documentClassificationSummarySchema).default([]),
    documents: z.array(pkspDocumentSchema),
  }),
);

export const documentVersionSchema = z.preprocess(
  normalizeDocumentVersionInput,
  z.object({
    id: z.string(),
    version: z.string(),
    fileName: z.string(),
    fileType: z.string(),
    fileSizeLabel: z.string(),
    author: z.string(),
    uploadedAt: z.string(),
    comment: z.string().optional(),
    isCurrent: z.boolean(),
    scanStatus: documentFileScanStatusSchema.default("not_scanned"),
    previewHref: z.string().nullable().default(null),
    downloadHref: z.string().nullable(),
  }),
);

export const documentActivitySchema = z.object({
  id: z.string(),
  title: z.string(),
  actor: z.string(),
  at: z.string(),
  description: z.string().optional(),
});

export const documentWorkflowTransitionSchema = z.preprocess(
  normalizeDocumentWorkflowTransitionInput,
  z.object({
    id: z.string(),
    fromStatus: documentFinalStatusSchema.nullable(),
    toStatus: documentFinalStatusSchema,
    actor: z.string(),
    at: z.string(),
    reason: z.string(),
  }),
);

export const documentShareSchema = z.preprocess(
  normalizeDocumentShareInput,
  z.object({
    id: z.string(),
    recipient: z.string(),
    sharedBy: z.string(),
    sharedAt: z.string(),
    expiresAt: z.string().nullable().default(null),
    message: z.string().nullable().default(null),
  }),
);
export const documentCommentSchema = z.preprocess(
  normalizeDocumentCommentInput,
  z.object({
    id: z.string(),
    author: z.string(),
    createdAt: z.string(),
    body: z.string(),
    mentions: z.array(z.string()).default([]),
    resolvedAt: z.string().nullable().default(null),
    resolvedBy: z.string().nullable().default(null),
    resolveReason: z.string().nullable().default(null),
  }),
);
export const documentOcrSchema = z.preprocess(
  normalizeDocumentOcrInput,
  z
    .object({
      status: documentOcrStatusSchema.default("disabled"),
      textExcerpt: z.string().nullable().default(null),
      language: z.string().nullable().default(null),
      confidence: z.coerce.number().min(0).max(1).nullable().default(null),
      updatedAt: z.string().nullable().default(null),
    })
    .default({
      status: "disabled",
      textExcerpt: null,
      language: null,
      confidence: null,
      updatedAt: null,
    }),
);
export const documentDigitalStampSchema = z.preprocess(
  normalizeDocumentDigitalStampInput,
  z.object({
    id: z.string(),
    label: z.string(),
    description: z.string().nullable().default(null),
    archiveState: documentArchiveStateSchema,
    requiresRetentionDate: capabilityBooleanSchema,
  }),
);
export const documentAppliedDigitalStampSchema = z.preprocess(
  normalizeDocumentAppliedDigitalStampInput,
  z.object({
    id: z.string(),
    label: z.string(),
    archiveState: documentArchiveStateSchema,
    retentionAt: z.string().nullable().default(null),
    appliedBy: z.string(),
    appliedAt: z.string(),
    reason: z.string(),
    reversible: capabilityBooleanSchema,
  }),
);

export const documentEditableMetadataFieldsSchema = z.object({
  title: z.boolean(),
  category: z.boolean(),
  owner: z.boolean(),
  department: z.boolean(),
  project: z.boolean(),
  folder: z.boolean(),
  classification: z.boolean(),
  tags: z.boolean(),
  description: z.boolean(),
  relatedRecord: z.boolean(),
  impactNote: z.boolean(),
});

export const documentDetailSchema = z.object({
  source: z.enum(["erpnext", "fixture"]),
  generatedAt: z.string(),
  document: z.preprocess(
    normalizeDocumentCapabilityInput,
    pkspDocumentBaseSchema.extend({
      description: z.string(),
      relatedRecord: z.string().nullable(),
      impactNote: z.string().nullable(),
      canUploadVersion: capabilityBooleanSchema,
      canDownload: capabilityBooleanSchema,
      canEditMetadata: capabilityBooleanSchema,
      canChangeArchiveState: capabilityBooleanSchema.optional(),
      canChangeFinalStatus: capabilityBooleanSchema.optional(),
      canRestoreVersion: capabilityBooleanSchema.optional(),
      canShareDocument: capabilityBooleanSchema.optional(),
      canRevokeDocumentShare: capabilityBooleanSchema.optional(),
      canCommentDocument: capabilityBooleanSchema.optional(),
      canResolveDocumentComment: capabilityBooleanSchema.optional(),
      canRequestOcr: capabilityBooleanSchema.optional(),
      canApplyDigitalStamp: capabilityBooleanSchema.optional(),
      canReverseDigitalStamp: capabilityBooleanSchema.optional(),
      canRequestRetentionDisposal: capabilityBooleanSchema.optional(),
      editableMetadataFields: documentEditableMetadataFieldsSchema.optional(),
      versions: z.array(documentVersionSchema),
      activity: z.array(documentActivitySchema),
      workflowHistory: z.array(documentWorkflowTransitionSchema).default([]),
      shares: z.array(documentShareSchema).default([]),
      comments: z.array(documentCommentSchema).default([]),
      ocr: documentOcrSchema,
      digitalStamps: z.array(documentDigitalStampSchema).default([]),
      appliedDigitalStamp: documentAppliedDigitalStampSchema.nullable().default(null),
      coEditing: documentCoEditingSchema,
    }),
  ),
}).transform((detail) => ({
  ...detail,
  document: {
    ...detail.document,
    canChangeArchiveState: detail.document.canChangeArchiveState ?? detail.document.canEditMetadata,
    canChangeFinalStatus: detail.document.canChangeFinalStatus ?? false,
    canRestoreVersion: detail.document.canRestoreVersion ?? false,
    canShareDocument: detail.document.canShareDocument ?? false,
    canRevokeDocumentShare: detail.document.canRevokeDocumentShare ?? false,
    canCommentDocument: detail.document.canCommentDocument ?? false,
    canResolveDocumentComment: detail.document.canResolveDocumentComment ?? false,
    canRequestOcr: detail.document.canRequestOcr ?? false,
    canApplyDigitalStamp: detail.document.canApplyDigitalStamp ?? false,
    canReverseDigitalStamp: detail.document.canReverseDigitalStamp ?? false,
    canRequestRetentionDisposal: detail.document.canRequestRetentionDisposal ?? false,
    editableMetadataFields:
      detail.document.editableMetadataFields ?? buildDocumentEditableMetadataFields(detail.document.canEditMetadata),
  },
}));

export const documentDownloadUrlSchema = z.object({
  url: z.string(),
});

export const documentPreviewUrlSchema = z.object({
  url: z.string(),
});

export const documentExportUrlSchema = z.object({
  url: z.string(),
});

export const documentCreatedSchema = z.preprocess(normalizeDocumentCreatedInput, z.object({
  name: z.string(),
}));

export const documentShareResponseSchema = z.object({
  status: z.literal("ok"),
  share_id: z.string(),
});

export const documentShareRevokeResponseSchema = z.object({
  status: z.literal("ok"),
});

export const documentArchiveStateResponseSchema = z.object({
  status: z.literal("ok"),
  name: z.string(),
  archive_state: documentArchiveStateSchema,
  retention_at: z.string().nullable().default(null),
});

export const documentsTagsResponseSchema = z.object({
  status: z.literal("ok"),
  updated: z.array(z.string()),
  mode: documentBulkTagModeSchema,
  tags: z.array(z.string()),
});

export const documentFinalStatusResponseSchema = z.object({
  status: z.literal("ok"),
  name: z.string(),
  final_status: documentFinalStatusSchema,
});

export const documentVersionRestoreResponseSchema = z.object({
  status: z.literal("ok"),
  name: z.string(),
  version_id: z.string(),
  version: z.string(),
});

export const documentRetentionDisposalResponseSchema = z.object({
  status: z.literal("ok"),
  name: z.string(),
  archive_state: z.literal("inactive"),
  retention_at: z.string().nullable().default(null),
});

export const documentUploadedVersionSchema = z.preprocess(normalizeDocumentUploadedVersionInput, z.object({
  id: z.string(),
  version: z.string(),
  isCurrent: capabilityBooleanSchema,
  fileName: z.string().optional(),
  uploadedAt: z.string().optional(),
}));
export const documentBatchUploadItemSchema = z.preprocess(
  normalizeDocumentBatchUploadItemInput,
  z.object({
    fileName: z.string(),
    documentName: z.string().nullable().default(null),
    title: z.string().nullable().default(null),
    status: z.enum(["accepted", "failed"]),
    message: z.string().nullable().default(null),
  }),
);
export const documentBatchUploadResultSchema = z.preprocess(
  normalizeDocumentBatchUploadResultInput,
  z.object({
    batchId: z.string().nullable().default(null),
    acceptedCount: z.coerce.number().int().nonnegative().default(0),
    failedCount: z.coerce.number().int().nonnegative().default(0),
    reportHref: z.string().nullable().default(null),
    items: z.array(documentBatchUploadItemSchema).default([]),
  }),
);

export type PkspDocument = z.infer<typeof pkspDocumentSchema>;
export type DocumentsList = z.infer<typeof documentsListSchema>;
export type DocumentDetail = z.infer<typeof documentDetailSchema>;
export type DocumentCreated = z.infer<typeof documentCreatedSchema>;
export type DocumentShareResponse = z.infer<typeof documentShareResponseSchema>;
export type DocumentShareRevokeResponse = z.infer<typeof documentShareRevokeResponseSchema>;
export type DocumentArchiveStateResponse = z.infer<typeof documentArchiveStateResponseSchema>;
export type DocumentsTagsResponse = z.infer<typeof documentsTagsResponseSchema>;
export type DocumentFinalStatusResponse = z.infer<typeof documentFinalStatusResponseSchema>;
export type DocumentVersionRestoreResponse = z.infer<typeof documentVersionRestoreResponseSchema>;
export type DocumentRetentionDisposalResponse = z.infer<typeof documentRetentionDisposalResponseSchema>;
export type DocumentUploadedVersion = z.infer<typeof documentUploadedVersionSchema>;
export type DocumentBatchUploadItem = z.infer<typeof documentBatchUploadItemSchema>;
export type DocumentBatchUploadResult = z.infer<typeof documentBatchUploadResultSchema>;
export type DocumentsSelectionCapabilities = {
  selectedCount: number;
  canExport: boolean;
  canArchive: boolean;
  canUpdateTags: boolean;
  exportBlockedCount: number;
  archiveBlockedCount: number;
  tagBlockedCount: number;
};
export type DocumentVersion = z.infer<typeof documentVersionSchema>;
export type DocumentFileScanStatus = z.infer<typeof documentFileScanStatusSchema>;
export type DocumentOcrStatus = z.infer<typeof documentOcrStatusSchema>;
export type DocumentOcr = z.infer<typeof documentOcrSchema>;
export type DocumentDigitalStamp = z.infer<typeof documentDigitalStampSchema>;
export type DocumentAppliedDigitalStamp = z.infer<typeof documentAppliedDigitalStampSchema>;
export type DocumentCoEditing = z.infer<typeof documentCoEditingSchema>;
export type DocumentCoEditingStatus = z.infer<typeof documentCoEditingStatusSchema>;
export type DocumentCoEditingEditor = z.infer<typeof documentCoEditingEditorSchema>;
export type DocumentFolder = z.infer<typeof documentFolderSchema>;
export type DocumentTagSummary = z.infer<typeof documentTagSummarySchema>;
export type DocumentClassificationSummary = z.infer<typeof documentClassificationSummarySchema>;
export type DocumentCustomView = z.infer<typeof documentCustomViewSchema>;
export type DocumentFormTemplate = z.infer<typeof documentFormTemplateSchema>;
export type DocumentFormTemplateField = z.infer<typeof documentFormTemplateFieldSchema>;
export type DocumentFormTemplateFieldType = z.infer<typeof documentFormTemplateFieldTypeSchema>;
export type DocumentFormTemplateSection = z.infer<typeof documentFormTemplateSectionSchema>;
export type DocumentFormTemplateStatus = z.infer<typeof documentFormTemplateStatusSchema>;
export type DocumentSortField = z.infer<typeof documentSortFieldSchema>;
export type DocumentSortDirection = z.infer<typeof documentSortDirectionSchema>;
export type DocumentsExportFormat = z.infer<typeof documentsExportFormatSchema>;
export type DocumentBulkTagMode = z.infer<typeof documentBulkTagModeSchema>;
export type DocumentBatchNamingMode = z.infer<typeof documentBatchNamingModeSchema>;
export type DocumentClassificationScheme = z.infer<typeof documentClassificationSchemeSchema>;
export type DocumentActivity = z.infer<typeof documentActivitySchema>;
export type DocumentWorkflowTransition = z.infer<typeof documentWorkflowTransitionSchema>;
export type DocumentShare = z.infer<typeof documentShareSchema>;
export type DocumentComment = z.infer<typeof documentCommentSchema>;
export type DocumentMetadataFieldName = (typeof documentMetadataFieldNames)[number];
export type DocumentEditableMetadataFields = z.infer<typeof documentEditableMetadataFieldsSchema>;
export type RawDocumentsListFilters = {
  view?: string | null;
  category?: string | null;
  archiveState?: string | null;
  owner?: string | null;
  folder?: string | null;
  tag?: string | null;
  classification?: string | null;
  query?: string | null;
  retentionFrom?: string | null;
  retentionTo?: string | null;
  sortBy?: string | null;
  sortDir?: string | null;
};
export type DocumentUploadCandidate = {
  documentName?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  comment?: string | null;
  isFirstVersion?: boolean | string | null;
};
export type RawDocumentMetadataInput = {
  documentName?: string | null;
  title?: string | null;
  category?: string | null;
  owner?: string | null;
  department?: string | null;
  project?: string | null;
  folder?: string | null;
  classification?: string | null;
  tagsText?: string | null;
  description?: string | null;
  relatedRecord?: string | null;
  impactNote?: string | null;
};
export type RawDocumentCreateInput = Omit<RawDocumentMetadataInput, "documentName">;
export type RawDocumentBatchUploadInput = RawDocumentCreateInput & {
  namingMode?: string | null;
  reason?: string | null;
  files?: Array<{
    fileName?: string | null;
    fileSize?: number | null;
  }> | null;
};
export type RawDocumentArchiveStateInput = {
  documentName?: string | null;
  archiveState?: string | null;
  retentionAt?: string | null;
  reason?: string | null;
};
export type RawDocumentRetentionDisposalInput = {
  documentName?: string | null;
  archiveState?: string | null;
  retentionAt?: string | null;
  reason?: string | null;
};
export type RawDocumentFinalStatusInput = {
  documentName?: string | null;
  finalStatus?: string | null;
  reason?: string | null;
};
export type RawDocumentVersionRestoreInput = {
  documentName?: string | null;
  versionId?: string | null;
  versionLabel?: string | null;
  reason?: string | null;
};
export type RawDocumentShareInput = {
  documentName?: string | null;
  recipient?: string | null;
  expiresAt?: string | null;
  message?: string | null;
};
export type RawDocumentShareRevokeInput = {
  documentName?: string | null;
  shareId?: string | null;
  reason?: string | null;
};
export type RawDocumentCommentCreateInput = {
  documentName?: string | null;
  body?: string | null;
};
export type RawDocumentCommentResolveInput = {
  documentName?: string | null;
  commentId?: string | null;
  reason?: string | null;
};
export type RawDocumentOcrRequestInput = {
  documentName?: string | null;
  reason?: string | null;
};
export type RawDocumentDigitalStampApplyInput = {
  documentName?: string | null;
  stampId?: string | null;
  retentionAt?: string | null;
  reason?: string | null;
};
export type RawDocumentDigitalStampReverseInput = {
  documentName?: string | null;
  stampId?: string | null;
  reason?: string | null;
};
export type RawDocumentClassificationCreateInput = {
  label?: string | null;
  scheme?: string | null;
  description?: string | null;
};
export type RawDocumentClassificationUpdateInput = RawDocumentClassificationCreateInput & {
  classificationId?: string | null;
  reason?: string | null;
};
export type RawDocumentClassificationDeleteInput = {
  classificationId?: string | null;
  reason?: string | null;
};
export type RawDocumentFolderCreateInput = {
  folderPath?: string | null;
};
export type RawDocumentFolderRenameInput = {
  folderPath?: string | null;
  newFolderPath?: string | null;
  reason?: string | null;
};
export type RawDocumentFolderDeleteInput = {
  folderPath?: string | null;
  reason?: string | null;
};
export type RawDocumentCustomViewCreateInput = {
  label?: string | null;
  description?: string | null;
  filters?: RawDocumentsListFilters;
  isShared?: boolean | string | null;
};
export type RawDocumentCustomViewUpdateInput = RawDocumentCustomViewCreateInput & {
  viewId?: string | null;
  reason?: string | null;
};
export type RawDocumentCustomViewDeleteInput = {
  viewId?: string | null;
  reason?: string | null;
};
export type RawDocumentFormTemplateFieldsInput = {
  label?: string | null;
  description?: string | null;
  category?: string | null;
  version?: string | null;
  status?: string | null;
  sectionId?: string | null;
  section?: string | null;
  fieldId?: string | null;
  fieldLabel?: string | null;
  fieldType?: string | null;
  required?: boolean | string | null;
  validation?: string | null;
  visibilityRule?: string | null;
  optionsText?: string | null;
};
export type RawDocumentFormTemplateCreateInput = RawDocumentFormTemplateFieldsInput;
export type RawDocumentFormTemplateUpdateInput = RawDocumentFormTemplateFieldsInput & {
  templateId?: string | null;
  reason?: string | null;
};
export type RawDocumentFormTemplateRetireInput = {
  templateId?: string | null;
  reason?: string | null;
};
export type RawDocumentsArchiveStateInput = {
  documentNames?: string | string[] | null;
  archiveState?: string | null;
  retentionAt?: string | null;
  reason?: string | null;
};
export type RawDocumentsTagsInput = {
  documentNames?: string | string[] | null;
  mode?: string | null;
  tagsText?: string | null;
  reason?: string | null;
};
export type DocumentUploadValidation =
  | {
      status: "ok";
      documentName: string;
      fileName: string;
      fileSize: number;
      extension: (typeof documentAllowedExtensions)[number];
      isFirstVersion: boolean;
      comment?: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentMetadataUpdate =
  | {
      status: "ok";
      documentName: string;
      title: string;
      category: z.infer<typeof documentCategorySchema>;
      owner: string;
      department: string;
      project: string | null;
      folder: string;
      classification: string;
      tags: string[];
      description: string;
      relatedRecord: string | null;
      impactNote: string | null;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentCreateRequest =
  | {
      status: "ok";
      title: string;
      category: z.infer<typeof documentCategorySchema>;
      owner: string;
      department: string;
      project: string | null;
      folder: string;
      classification: string;
      tags: string[];
      description: string;
      relatedRecord: string | null;
      impactNote: string | null;
      initialFinalStatus: "draft";
      initialArchiveState: "active";
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentBatchUploadRequest =
  | {
      status: "ok";
      titlePrefix: string;
      namingMode: DocumentBatchNamingMode;
      category: z.infer<typeof documentCategorySchema>;
      owner: string;
      department: string;
      project: string | null;
      folder: string;
      classification: string;
      tags: string[];
      description: string;
      relatedRecord: string | null;
      impactNote: string | null;
      reason: string;
      files: Array<{
        fileName: string;
        fileSize: number;
        extension: (typeof documentAllowedExtensions)[number];
      }>;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentArchiveStateUpdate =
  | {
      status: "ok";
      documentName: string;
      archiveState: z.infer<typeof documentArchiveStateSchema>;
      retentionAt: string | null;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentRetentionDisposalRequest =
  | {
      status: "ok";
      documentName: string;
      archiveState: z.infer<typeof documentArchiveStateSchema>;
      retentionAt: string | null;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentFinalStatusUpdate =
  | {
      status: "ok";
      documentName: string;
      finalStatus: z.infer<typeof documentFinalStatusSchema>;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentVersionRestore =
  | {
      status: "ok";
      documentName: string;
      versionId: string;
      versionLabel: string | null;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentShareRequest =
  | {
      status: "ok";
      documentName: string;
      recipient: string;
      expiresAt: string | null;
      message: string | null;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentOcrRequest =
  | {
      status: "ok";
      documentName: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentDigitalStampApplyRequest =
  | {
      status: "ok";
      documentName: string;
      stampId: string;
      retentionAt: string | null;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentDigitalStampReverseRequest =
  | {
      status: "ok";
      documentName: string;
      stampId: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentShareRevokeRequest =
  | {
      status: "ok";
      documentName: string;
      shareId: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentCommentCreateRequest =
  | {
      status: "ok";
      documentName: string;
      body: string;
      mentions: string[];
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentCommentResolveRequest =
  | {
      status: "ok";
      documentName: string;
      commentId: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentClassificationCreateRequest =
  | {
      status: "ok";
      label: string;
      scheme: DocumentClassificationScheme;
      description: string | null;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentClassificationUpdateRequest =
  | {
      status: "ok";
      classificationId: string;
      label: string;
      scheme: DocumentClassificationScheme;
      description: string | null;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentClassificationDeleteRequest =
  | {
      status: "ok";
      classificationId: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentFolderCreateRequest =
  | {
      status: "ok";
      folderPath: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentFolderRenameRequest =
  | {
      status: "ok";
      folderPath: string;
      newFolderPath: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentFolderDeleteRequest =
  | {
      status: "ok";
      folderPath: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentCustomViewCreateRequest =
  | {
      status: "ok";
      label: string;
      description: string | null;
      filters: DocumentsListFilters;
      isShared: boolean;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentCustomViewUpdateRequest =
  | {
      status: "ok";
      viewId: string;
      label: string;
      description: string | null;
      filters: DocumentsListFilters;
      isShared: boolean;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentCustomViewDeleteRequest =
  | {
      status: "ok";
      viewId: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentFormTemplateCommandFields = {
  label: string;
  description: string | null;
  category: z.infer<typeof documentCategorySchema>;
  version: string;
  templateStatus: DocumentFormTemplateStatus;
  sections: DocumentFormTemplateSection[];
};
export type DocumentFormTemplateCreateRequest =
  | ({
      status: "ok";
    } & DocumentFormTemplateCommandFields)
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentFormTemplateUpdateRequest =
  | ({
      status: "ok";
      templateId: string;
      reason: string;
    } & DocumentFormTemplateCommandFields)
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentFormTemplateRetireRequest =
  | {
      status: "ok";
      templateId: string;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentsArchiveStateUpdate =
  | {
      status: "ok";
      documentNames: string[];
      archiveState: z.infer<typeof documentArchiveStateSchema>;
      retentionAt: string | null;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
export type DocumentsTagsUpdate =
  | {
      status: "ok";
      documentNames: string[];
      mode: DocumentBulkTagMode;
      tags: string[];
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
type ArchiveStateFieldsValidation =
  | {
      status: "ok";
      archiveState: z.infer<typeof documentArchiveStateSchema>;
      retentionAt: string | null;
      reason: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
type MetadataFieldsValidation =
  | {
      status: "ok";
      title: string;
      category: z.infer<typeof documentCategorySchema>;
      owner: string;
      department: string;
      project: string | null;
      folder: string;
      classification: string;
      tags: string[];
      description: string;
      relatedRecord: string | null;
      impactNote: string | null;
    }
  | {
      status: "error";
      messageFa: string;
    };
type DocumentFolderPathValidation =
  | {
      status: "ok";
      path: string;
    }
  | {
      status: "error";
      messageFa: string;
    };
type DocumentClassificationFieldsValidation =
  | {
      status: "ok";
      label: string;
      scheme: DocumentClassificationScheme;
      description: string | null;
    }
  | {
      status: "error";
      messageFa: string;
    };
type DocumentCustomViewFieldsValidation =
  | {
      status: "ok";
      label: string;
      description: string | null;
      filters: DocumentsListFilters;
      isShared: boolean;
    }
  | {
      status: "error";
      messageFa: string;
    };
type DocumentFormTemplateFieldsValidation =
  | ({
      status: "ok";
    } & DocumentFormTemplateCommandFields)
  | {
      status: "error";
      messageFa: string;
    };
type DocumentFormTemplateIdValidation =
  | {
      status: "ok";
      id: string;
    }
  | {
      status: "error";
      messageFa: string;
    };

export function buildDocumentEditableMetadataFields(
  defaultValue: boolean,
  overrides: Partial<Record<DocumentMetadataFieldName, boolean>> = {},
): DocumentEditableMetadataFields {
  return documentMetadataFieldNames.reduce((fields, field) => {
    fields[field] = overrides[field] ?? defaultValue;
    return fields;
  }, {} as DocumentEditableMetadataFields);
}

export function hasEditableDocumentMetadataFields(fields: DocumentEditableMetadataFields) {
  return Object.values(fields).some(Boolean);
}

export function normalizeDocumentExportNames(value: string | null | undefined) {
  return normalizeDocumentNameList(value);
}

export function normalizeDocumentsExportFormat(value: string | null | undefined): DocumentsExportFormat {
  const format = documentsExportFormatSchema.safeParse(cleanFilterText(value));

  return format.success ? format.data : "csv";
}

function normalizeDocumentCapabilityInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const rawCapabilities =
    record.capabilities && typeof record.capabilities === "object" && !Array.isArray(record.capabilities)
      ? (record.capabilities as Record<string, unknown>)
      : {};

  return {
    ...record,
    canDownload: record.canDownload ?? record.can_download,
    canUploadVersion: record.canUploadVersion ?? record.can_upload_version,
    canEditMetadata: record.canEditMetadata ?? record.can_edit_metadata,
    canChangeArchiveState: record.canChangeArchiveState ?? record.can_change_archive_state,
    canChangeFinalStatus: record.canChangeFinalStatus ?? record.can_change_final_status,
    canRestoreVersion: record.canRestoreVersion ?? record.can_restore_version,
    canShareDocument: record.canShareDocument ?? record.can_share_document,
    canRevokeDocumentShare: record.canRevokeDocumentShare ?? record.can_revoke_document_share,
    canCommentDocument: record.canCommentDocument ?? record.can_comment_document,
    canResolveDocumentComment: record.canResolveDocumentComment ?? record.can_resolve_document_comment,
    canRequestOcr: record.canRequestOcr ?? record.can_request_ocr,
    canApplyDigitalStamp: record.canApplyDigitalStamp ?? record.can_apply_digital_stamp,
    canReverseDigitalStamp: record.canReverseDigitalStamp ?? record.can_reverse_digital_stamp,
    canRequestRetentionDisposal: record.canRequestRetentionDisposal ?? record.can_request_retention_disposal,
    ocr: record.ocr ?? {
      status: record.ocrStatus ?? record.ocr_status,
      textExcerpt: record.ocrTextExcerpt ?? record.ocr_text_excerpt ?? record.ocr_text,
      language: record.ocrLanguage ?? record.ocr_language,
      confidence: record.ocrConfidence ?? record.ocr_confidence,
      updatedAt: record.ocrUpdatedAt ?? record.ocr_updated_at,
    },
    digitalStamps: record.digitalStamps ?? record.digital_stamps ?? record.available_stamps,
    appliedDigitalStamp: record.appliedDigitalStamp ?? record.applied_digital_stamp ?? record.active_digital_stamp ?? null,
    coEditing: record.coEditing ?? record.co_editing ?? buildDefaultDocumentCoEditing(record),
    workflowHistory: record.workflowHistory ?? record.workflow_history,
    shares: record.shares ?? record.active_shares,
    comments: record.comments ?? record.document_comments,
    capabilities: {
      canDownload:
        rawCapabilities.canDownload ??
        rawCapabilities.can_download ??
        record.canDownload ??
        record.can_download,
      canExport:
        rawCapabilities.canExport ??
        rawCapabilities.can_export ??
        record.canExport ??
        record.can_export,
      canChangeArchiveState:
        rawCapabilities.canChangeArchiveState ??
        rawCapabilities.can_change_archive_state ??
        record.canChangeArchiveState ??
        record.can_change_archive_state,
      canUpdateTags:
        rawCapabilities.canUpdateTags ??
        rawCapabilities.can_update_tags ??
        record.canUpdateTags ??
        record.can_update_tags,
    },
  };
}

function normalizeDocumentsListInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    canManageFolders: record.canManageFolders ?? record.can_manage_folders ?? false,
    canManageCustomViews: record.canManageCustomViews ?? record.can_manage_custom_views ?? false,
    canManageClassifications: record.canManageClassifications ?? record.can_manage_classifications ?? false,
    canManageFormTemplates: record.canManageFormTemplates ?? record.can_manage_form_templates ?? false,
    canBatchUpload: record.canBatchUpload ?? record.can_batch_upload ?? false,
    customViews: record.customViews ?? record.custom_views,
    formTemplates: record.formTemplates ?? record.form_templates ?? record.request_form_templates,
    classifications: record.classifications ?? record.classification_schemes,
  };
}

function normalizeDocumentWorkflowTransitionInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    id: record.id ?? record.name,
    fromStatus: record.fromStatus ?? record.from_status ?? null,
    toStatus: record.toStatus ?? record.to_status,
  };
}

function normalizeDocumentShareInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    id: record.id ?? record.name,
    sharedBy: record.sharedBy ?? record.shared_by,
    sharedAt: record.sharedAt ?? record.shared_at,
    expiresAt: record.expiresAt ?? record.expires_at ?? null,
  };
}

function normalizeDocumentCommentInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    id: record.id ?? record.name,
    createdAt: record.createdAt ?? record.created_at ?? record.creation,
    resolvedAt: record.resolvedAt ?? record.resolved_at ?? null,
    resolvedBy: record.resolvedBy ?? record.resolved_by ?? null,
    resolveReason: record.resolveReason ?? record.resolve_reason ?? null,
  };
}

function normalizeDocumentOcrInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    textExcerpt: record.textExcerpt ?? record.text_excerpt ?? record.ocr_text_excerpt ?? record.ocr_text ?? null,
    updatedAt: record.updatedAt ?? record.updated_at ?? record.ocr_updated_at ?? null,
  };
}

function normalizeDocumentDigitalStampInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const id = record.id ?? record.name ?? record.stamp_id ?? record.value;

  return {
    ...record,
    id,
    label: record.label ?? record.title ?? record.stamp ?? id,
    archiveState: record.archiveState ?? record.archive_state ?? record.target_archive_state ?? "inactive",
    requiresRetentionDate: record.requiresRetentionDate ?? record.requires_retention_date ?? record.retention_required ?? true,
  };
}

function normalizeDocumentAppliedDigitalStampInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const id = record.id ?? record.name ?? record.stamp_id ?? record.value;

  return {
    ...record,
    id,
    label: record.label ?? record.title ?? record.stamp ?? id,
    archiveState: record.archiveState ?? record.archive_state ?? record.target_archive_state ?? "inactive",
    retentionAt: record.retentionAt ?? record.retention_at ?? null,
    appliedBy: record.appliedBy ?? record.applied_by,
    appliedAt: record.appliedAt ?? record.applied_at ?? record.creation,
  };
}

function buildDefaultDocumentCoEditing(record: Record<string, unknown>) {
  return {
    status: record.co_editing_status ?? record.coEditingStatus ?? "versioned_upload",
    provider: record.co_editing_provider ?? record.coEditingProvider ?? null,
    sessionId: record.co_editing_session_id ?? record.coEditingSessionId ?? null,
    activeEditors: record.active_editors ?? record.activeEditors ?? [],
    lockedBy: record.locked_by ?? record.lockedBy ?? null,
    lockedAt: record.locked_at ?? record.lockedAt ?? null,
    launchHref: record.launch_href ?? record.launchHref ?? null,
    message: record.message_fa ?? record.messageFa ?? record.message ?? null,
  };
}

function normalizeCoEditingLaunchHref(value: unknown) {
  if (typeof value !== "string") {
    return value ?? null;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);

    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function normalizeDocumentCoEditingInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const rawEditors = record.activeEditors ?? record.active_editors ?? [];
  const activeEditors = Array.isArray(rawEditors)
    ? rawEditors.map((editor) => {
        if (!editor || typeof editor !== "object") {
          return editor;
        }

        const editorRecord = editor as Record<string, unknown>;

        return {
          ...editorRecord,
          name: editorRecord.name,
          joinedAt: editorRecord.joinedAt ?? editorRecord.joined_at ?? null,
        };
      })
    : [];

  return {
    ...record,
    status: record.status ?? record.co_editing_status ?? record.coEditingStatus ?? "versioned_upload",
    provider: record.provider ?? record.co_editing_provider ?? record.coEditingProvider ?? null,
    sessionId: record.sessionId ?? record.co_editing_session_id ?? record.coEditingSessionId ?? null,
    activeEditors,
    lockedBy: record.lockedBy ?? record.locked_by ?? null,
    lockedAt: record.lockedAt ?? record.locked_at ?? null,
    launchHref: record.launchHref ?? record.launch_href ?? null,
    message: record.message ?? record.message_fa ?? record.messageFa ?? null,
  };
}

function normalizeDocumentFolderInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const path = record.path ?? record.folder ?? record.folder_path ?? record.name;

  return {
    ...record,
    path,
    label: record.label ?? record.title ?? path,
    documentCount: record.documentCount ?? record.document_count ?? record.count,
  };
}

function normalizeDocumentTagSummaryInput(value: unknown) {
  if (typeof value === "string") {
    return { label: value, documentCount: 0 };
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    label: record.label ?? record.tag ?? record.name,
    documentCount: record.documentCount ?? record.document_count ?? record.count,
  };
}

function normalizeDocumentClassificationSummaryInput(value: unknown) {
  if (typeof value === "string") {
    return { id: value, label: value, scheme: "subject", documentCount: 0 };
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const id = record.id ?? record.name ?? record.classification_id ?? record.label ?? record.classification;
  const label = record.label ?? record.title ?? record.classification ?? id;

  return {
    ...record,
    id,
    label,
    scheme: record.scheme ?? record.classification_scheme ?? "subject",
    documentCount: record.documentCount ?? record.document_count ?? record.count,
  };
}

function normalizeDocumentCustomViewInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    id: record.id ?? record.name ?? record.view ?? record.view_id,
    label: record.label ?? record.title ?? record.name,
    filters: normalizeCustomViewFilters(record.filters),
    documentCount: record.documentCount ?? record.document_count ?? record.count,
    isDefault: record.isDefault ?? record.is_default ?? false,
    isShared: record.isShared ?? record.is_shared ?? false,
  };
}

function normalizeDocumentFormTemplateInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const id = record.id ?? record.name ?? record.template_id;

  return {
    ...record,
    id,
    label: record.label ?? record.title ?? record.template_name ?? id,
    category: record.category ?? record.document_category ?? null,
    updatedAt: record.updatedAt ?? record.updated_at ?? record.modified ?? null,
    documentCount: record.documentCount ?? record.document_count ?? record.usage_count,
  };
}

function normalizeDocumentFormTemplateSectionInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const id = record.id ?? record.name ?? record.section_id ?? record.label ?? record.title;

  return {
    ...record,
    id,
    label: record.label ?? record.title ?? id,
  };
}

function normalizeDocumentFormTemplateFieldInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;
  const id = record.id ?? record.name ?? record.fieldname ?? record.field_id ?? record.label;

  return {
    ...record,
    id,
    label: record.label ?? record.title ?? record.field_label ?? id,
    type: record.type ?? record.fieldType ?? record.field_type ?? "text",
    required: record.required ?? record.is_required ?? false,
    validation: record.validation ?? record.validation_rule ?? record.validation_hint ?? null,
    visibilityRule: record.visibilityRule ?? record.visibility_rule ?? record.visible_when ?? null,
  };
}

function normalizeCustomViewFilters(value: unknown): DocumentsListFilters {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const filters = value as Record<string, unknown>;

  return normalizeDocumentsListFilters({
    query: toNullableString(filters.query),
    category: toNullableString(filters.category),
    archiveState: toNullableString(filters.archiveState ?? filters.archive_state),
    owner: toNullableString(filters.owner),
    folder: toNullableString(filters.folder),
    tag: toNullableString(filters.tag),
    classification: toNullableString(filters.classification),
    retentionFrom: toNullableString(filters.retentionFrom ?? filters.retention_from),
    retentionTo: toNullableString(filters.retentionTo ?? filters.retention_to),
    sortBy: toNullableString(filters.sortBy ?? filters.sort_by),
    sortDir: toNullableString(filters.sortDir ?? filters.sort_dir),
  });
}

function normalizeDocumentCreatedInput(value: unknown) {
  if (typeof value === "string") {
    return { name: value };
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    name: record.name ?? record.documentName ?? record.document_name,
  };
}

function normalizeDocumentUploadedVersionInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    id: record.id ?? record.name,
    isCurrent: record.isCurrent ?? record.is_current,
    fileName: record.fileName ?? record.file_name,
    uploadedAt: record.uploadedAt ?? record.uploaded_at,
  };
}

function normalizeDocumentBatchUploadItemInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    fileName: record.fileName ?? record.file_name,
    documentName: record.documentName ?? record.document_name ?? record.name ?? null,
    title: record.title ?? record.document_title ?? null,
    message: record.message ?? record.error ?? null,
  };
}

function normalizeDocumentBatchUploadResultInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    batchId: record.batchId ?? record.batch_id ?? record.name ?? null,
    acceptedCount: record.acceptedCount ?? record.accepted_count ?? record.created_count,
    failedCount: record.failedCount ?? record.failed_count ?? record.error_count,
    reportHref: record.reportHref ?? record.report_href ?? record.error_report_url ?? null,
  };
}

function normalizeDocumentVersionInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  const record = value as Record<string, unknown>;

  return {
    ...record,
    scanStatus: record.scanStatus ?? record.scan_status,
    previewHref: record.previewHref ?? record.preview_href,
  };
}

export function resolveDocumentsSelectionCapabilities(
  documents: PkspDocument[],
  selectedNames: Iterable<string>,
): DocumentsSelectionCapabilities {
  const documentsByName = new Map(documents.map((document) => [document.name, document]));
  const uniqueSelectedNames = Array.from(new Set(Array.from(selectedNames).filter(Boolean)));
  const selectedDocuments = uniqueSelectedNames.flatMap((name) => {
    const document = documentsByName.get(name);
    return document ? [document] : [];
  });
  const missingCount = uniqueSelectedNames.length - selectedDocuments.length;
  const exportBlockedCount = missingCount + selectedDocuments.filter((document) => !document.capabilities.canExport).length;
  const archiveBlockedCount = missingCount + selectedDocuments.filter((document) => !document.capabilities.canChangeArchiveState).length;
  const tagBlockedCount = missingCount + selectedDocuments.filter((document) => !document.capabilities.canUpdateTags).length;

  return {
    selectedCount: uniqueSelectedNames.length,
    canExport: uniqueSelectedNames.length > 0 && exportBlockedCount === 0,
    canArchive: uniqueSelectedNames.length > 0 && archiveBlockedCount === 0,
    canUpdateTags: uniqueSelectedNames.length > 0 && tagBlockedCount === 0,
    exportBlockedCount,
    archiveBlockedCount,
    tagBlockedCount,
  };
}

export function isDocumentVersionDownloadAllowed(version: Pick<DocumentVersion, "downloadHref" | "scanStatus">, canDownload: boolean) {
  return canDownload && version.scanStatus === "clean" && Boolean(version.downloadHref);
}

export function isDocumentVersionPreviewAllowed(version: Pick<DocumentVersion, "previewHref" | "scanStatus">, canDownload: boolean) {
  return canDownload && version.scanStatus === "clean" && Boolean(version.previewHref);
}

export function normalizeDocumentsListFilters(filters: RawDocumentsListFilters = {}): DocumentsListFilters {
  const view = normalizeDocumentCustomViewId(filters.view);
  const query = cleanFilterText(filters.query);
  const owner = cleanFilterText(filters.owner);
  const folder = cleanFilterText(filters.folder);
  const tag = cleanFilterText(filters.tag);
  const classification = cleanFilterText(filters.classification);
  const categoryValue = cleanFilterText(filters.category);
  const archiveStateValue = cleanFilterText(filters.archiveState);
  const retentionFrom = normalizeOptionalDateFilter(filters.retentionFrom);
  const retentionTo = normalizeOptionalDateFilter(filters.retentionTo);
  const category = documentCategorySchema.safeParse(categoryValue);
  const archiveState = documentArchiveStateSchema.safeParse(archiveStateValue);
  const sortBy = documentSortFieldSchema.safeParse(cleanFilterText(filters.sortBy));
  const sortDir = documentSortDirectionSchema.safeParse(cleanFilterText(filters.sortDir));

  return {
    ...(view ? { view } : {}),
    ...(query ? { query } : {}),
    ...(owner ? { owner } : {}),
    ...(folder ? { folder } : {}),
    ...(tag ? { tag } : {}),
    ...(classification ? { classification } : {}),
    ...(category.success ? { category: category.data } : {}),
    ...(archiveState.success ? { archiveState: archiveState.data } : {}),
    ...(retentionFrom ? { retentionFrom } : {}),
    ...(retentionTo ? { retentionTo } : {}),
    ...(sortBy.success ? { sortBy: sortBy.data, sortDir: sortDir.success ? sortDir.data : "asc" } : {}),
  };
}

function normalizeDocumentCustomViewId(value: string | null | undefined) {
  const id = cleanFilterText(value);

  if (!id || id.length > 80 || !documentCustomViewIdPattern.test(id)) {
    return undefined;
  }

  return id;
}

function toNullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function cleanFilterText(value: string | null | undefined) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validateDocumentFolderPath(
  value: string | null | undefined,
  missingMessageFa = "مسیر پوشه الزامی است.",
): DocumentFolderPathValidation {
  const rawPath = cleanFilterText(value);

  if (!rawPath) {
    return { status: "error", messageFa: missingMessageFa };
  }

  if (rawPath.length > documentMetadataMaxTextLength) {
    return { status: "error", messageFa: "مسیر پوشه نباید بیشتر از ۲۴۰ کاراکتر باشد." };
  }

  if (/[\\\u0000-\u001F\u007F]/.test(rawPath)) {
    return { status: "error", messageFa: "مسیر پوشه معتبر نیست." };
  }

  const segments = rawPath.split("/").map((segment) => segment.trim());
  const hasInvalidSegment = segments.some((segment) => !segment || segment === "." || segment === ".." || segment.length > 80);

  if (hasInvalidSegment) {
    return { status: "error", messageFa: "مسیر پوشه معتبر نیست." };
  }

  const path = segments.join(" / ");

  if (path.length > documentMetadataMaxTextLength) {
    return { status: "error", messageFa: "مسیر پوشه نباید بیشتر از ۲۴۰ کاراکتر باشد." };
  }

  return {
    status: "ok",
    path,
  };
}

export function validateDocumentUploadCandidate(input: DocumentUploadCandidate): DocumentUploadValidation {
  const documentName = cleanFilterText(input.documentName);
  const fileName = cleanFilterText(input.fileName);
  const comment = cleanFilterText(input.comment);
  const fileSize = typeof input.fileSize === "number" ? input.fileSize : 0;
  const isFirstVersion = normalizeBooleanFlag(input.isFirstVersion);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!fileName || fileSize <= 0) {
    return { status: "error", messageFa: "انتخاب فایل الزامی است." };
  }

  if (fileSize > documentMaxUploadBytes) {
    return { status: "error", messageFa: "حجم فایل نباید بیشتر از ۲۵ مگابایت باشد." };
  }

  const extension = extractExtension(fileName);
  if (!isAllowedExtension(extension)) {
    return { status: "error", messageFa: "نوع فایل مجاز نیست." };
  }

  return {
    status: "ok",
    documentName,
    fileName,
    fileSize,
    extension,
    isFirstVersion,
    ...(comment ? { comment } : {}),
  };
}

export function validateDocumentMetadataInput(input: RawDocumentMetadataInput): DocumentMetadataUpdate {
  const documentName = cleanFilterText(input.documentName);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  const fields = validateDocumentMetadataFields(input);
  if (fields.status === "error") {
    return fields;
  }

  return {
    status: "ok",
    documentName,
    title: fields.title,
    category: fields.category,
    owner: fields.owner,
    department: fields.department,
    project: fields.project,
    folder: fields.folder,
    classification: fields.classification,
    tags: fields.tags,
    description: fields.description,
    relatedRecord: fields.relatedRecord,
    impactNote: fields.impactNote,
  };
}

export function validateDocumentCreateInput(input: RawDocumentCreateInput): DocumentCreateRequest {
  const fields = validateDocumentMetadataFields(input);

  if (fields.status === "error") {
    return fields;
  }

  return {
    status: "ok",
    title: fields.title,
    category: fields.category,
    owner: fields.owner,
    department: fields.department,
    project: fields.project,
    folder: fields.folder,
    classification: fields.classification,
    tags: fields.tags,
    description: fields.description,
    relatedRecord: fields.relatedRecord,
    impactNote: fields.impactNote,
    initialFinalStatus: "draft",
    initialArchiveState: "active",
  };
}

export function validateDocumentBatchUploadInput(input: RawDocumentBatchUploadInput): DocumentBatchUploadRequest {
  const fields = validateDocumentMetadataFields({ ...input, title: input.title });
  const namingMode = documentBatchNamingModeSchema.safeParse(cleanFilterText(input.namingMode));
  const reason = cleanFilterText(input.reason);
  const files = validateDocumentBatchUploadFiles(input.files);

  if (fields.status === "error") {
    return fields;
  }

  if (!namingMode.success) {
    return { status: "error", messageFa: "روش نام‌گذاری ورود گروهی معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل ورود گروهی الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل ورود گروهی بیش از حد مجاز است." };
  }

  if (files.status === "error") {
    return files;
  }

  return {
    status: "ok",
    titlePrefix: fields.title,
    namingMode: namingMode.data,
    category: fields.category,
    owner: fields.owner,
    department: fields.department,
    project: fields.project,
    folder: fields.folder,
    classification: fields.classification,
    tags: fields.tags,
    description: fields.description,
    relatedRecord: fields.relatedRecord,
    impactNote: fields.impactNote,
    reason,
    files: files.files,
  };
}

export function validateDocumentArchiveStateInput(input: RawDocumentArchiveStateInput): DocumentArchiveStateUpdate {
  const documentName = cleanFilterText(input.documentName);
  const fields = validateArchiveStateFields(input);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (fields.status === "error") {
    return fields;
  }

  return {
    status: "ok",
    documentName,
    archiveState: fields.archiveState,
    retentionAt: fields.retentionAt,
    reason: fields.reason,
  };
}

export function validateDocumentRetentionDisposalInput(input: RawDocumentRetentionDisposalInput): DocumentRetentionDisposalRequest {
  const documentName = cleanFilterText(input.documentName);
  const archiveState = documentArchiveStateSchema.safeParse(cleanFilterText(input.archiveState));
  const retentionAt = normalizeArchiveRetentionDate(input.retentionAt);
  const reason = cleanFilterText(input.reason);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!archiveState.success) {
    return { status: "error", messageFa: "وضعیت بایگانی معتبر نیست." };
  }

  if (archiveState.data === "legal_hold") {
    return { status: "error", messageFa: "توقف حقوقی مانع حذف یا امحای مستند است." };
  }

  if (archiveState.data !== "inactive") {
    return { status: "error", messageFa: "امحا فقط برای مستندهای بایگانی‌شده (غیرفعال) مجاز است." };
  }

  if (retentionAt === undefined) {
    return { status: "error", messageFa: "تاریخ نگهداری معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل درخواست امحا الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل درخواست امحا بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    archiveState: archiveState.data,
    retentionAt: retentionAt ?? null,
    reason,
  };
}

export function validateDocumentsArchiveStateInput(input: RawDocumentsArchiveStateInput): DocumentsArchiveStateUpdate {
  const documentNames = normalizeDocumentNameList(input.documentNames);
  const fields = validateArchiveStateFields(input);

  if (documentNames.length === 0) {
    return { status: "error", messageFa: "حداقل یک مستند برای بایگانی گروهی انتخاب کنید." };
  }

  if (fields.status === "error") {
    return fields;
  }

  return {
    status: "ok",
    documentNames,
    archiveState: fields.archiveState,
    retentionAt: fields.retentionAt,
    reason: fields.reason,
  };
}

export function validateDocumentsTagsInput(input: RawDocumentsTagsInput): DocumentsTagsUpdate {
  const documentNames = normalizeDocumentNameList(input.documentNames);
  const mode = documentBulkTagModeSchema.safeParse(cleanFilterText(input.mode));
  const tags = parseTags(input.tagsText);
  const reason = cleanFilterText(input.reason);

  if (documentNames.length === 0) {
    return { status: "error", messageFa: "حداقل یک مستند برای تغییر برچسب انتخاب کنید." };
  }

  if (!mode.success) {
    return { status: "error", messageFa: "نوع تغییر برچسب معتبر نیست." };
  }

  if (tags.length === 0) {
    return { status: "error", messageFa: "حداقل یک برچسب برای تغییر گروهی وارد کنید." };
  }

  if (tags.length > documentMetadataMaxTags || tags.some((tag) => tag.length > documentMetadataMaxTagLength)) {
    return { status: "error", messageFa: "برچسب‌های مستند بیش از حد مجاز هستند." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل تغییر برچسب گروهی الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل تغییر برچسب گروهی بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentNames,
    mode: mode.data,
    tags,
    reason,
  };
}

export function validateDocumentFinalStatusInput(input: RawDocumentFinalStatusInput): DocumentFinalStatusUpdate {
  const documentName = cleanFilterText(input.documentName);
  const finalStatus = documentFinalStatusSchema.safeParse(cleanFilterText(input.finalStatus));
  const reason = cleanFilterText(input.reason);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!finalStatus.success) {
    return { status: "error", messageFa: "وضعیت نهایی معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل تغییر وضعیت نهایی الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل تغییر وضعیت نهایی بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    finalStatus: finalStatus.data,
    reason,
  };
}

export function validateDocumentVersionRestoreInput(input: RawDocumentVersionRestoreInput): DocumentVersionRestore {
  const documentName = cleanFilterText(input.documentName);
  const versionId = cleanFilterText(input.versionId);
  const versionLabel = cleanFilterText(input.versionLabel) ?? null;
  const reason = cleanFilterText(input.reason);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!versionId) {
    return { status: "error", messageFa: "نسخه هدف معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل بازیابی نسخه الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل بازیابی نسخه بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    versionId,
    versionLabel,
    reason,
  };
}

export function validateDocumentShareInput(input: RawDocumentShareInput): DocumentShareRequest {
  const documentName = cleanFilterText(input.documentName);
  const recipient = cleanFilterText(input.recipient);
  const expiresAt = normalizeOptionalDateFilter(input.expiresAt) ?? null;
  const rawExpiresAt = cleanFilterText(input.expiresAt);
  const message = cleanFilterText(input.message) ?? null;

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!recipient || !z.string().email().safeParse(recipient).success) {
    return { status: "error", messageFa: "گیرنده اشتراک معتبر نیست." };
  }

  if (rawExpiresAt && !expiresAt) {
    return { status: "error", messageFa: "تاریخ انقضا معتبر نیست." };
  }

  if (recipient.length > documentMetadataMaxTextLength) {
    return { status: "error", messageFa: "طول گیرنده اشتراک بیش از حد مجاز است." };
  }

  if ((message?.length ?? 0) > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول پیام اشتراک بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    recipient,
    expiresAt,
    message,
  };
}

export function validateDocumentShareRevokeInput(input: RawDocumentShareRevokeInput): DocumentShareRevokeRequest {
  const documentName = cleanFilterText(input.documentName);
  const shareId = cleanFilterText(input.shareId);
  const reason = cleanFilterText(input.reason);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!shareId) {
    return { status: "error", messageFa: "شناسه اشتراک معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل لغو اشتراک الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل لغو اشتراک بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    shareId,
    reason,
  };
}

export function validateDocumentCommentCreateInput(input: RawDocumentCommentCreateInput): DocumentCommentCreateRequest {
  const documentName = cleanFilterText(input.documentName);
  const body = cleanFilterText(input.body);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!body) {
    return { status: "error", messageFa: "متن نظر الزامی است." };
  }

  if (body.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول متن نظر بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    body,
    mentions: extractDocumentCommentMentions(body),
  };
}

export function validateDocumentCommentResolveInput(input: RawDocumentCommentResolveInput): DocumentCommentResolveRequest {
  const documentName = cleanFilterText(input.documentName);
  const commentId = cleanFilterText(input.commentId);
  const reason = cleanFilterText(input.reason);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!commentId || commentId.length > 140 || /[\u0000-\u001F\u007F]/.test(commentId)) {
    return { status: "error", messageFa: "شناسه نظر معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل حل نظر الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل حل نظر بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    commentId,
    reason,
  };
}

export function validateDocumentOcrRequestInput(input: RawDocumentOcrRequestInput): DocumentOcrRequest {
  const documentName = cleanFilterText(input.documentName);
  const reason = cleanFilterText(input.reason);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل درخواست OCR الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل درخواست OCR بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    reason,
  };
}

export function validateDocumentDigitalStampApplyInput(input: RawDocumentDigitalStampApplyInput): DocumentDigitalStampApplyRequest {
  const documentName = cleanFilterText(input.documentName);
  const stampId = validateDocumentStampId(input.stampId);
  const retentionAt = normalizeArchiveRetentionDate(input.retentionAt);
  const reason = cleanFilterText(input.reason);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (stampId.status === "error") {
    return stampId;
  }

  if (retentionAt === undefined) {
    return { status: "error", messageFa: "تاریخ نگهداری مهر معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل ثبت مهر دیجیتال الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل ثبت مهر دیجیتال بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    stampId: stampId.id,
    retentionAt,
    reason,
  };
}

export function validateDocumentDigitalStampReverseInput(
  input: RawDocumentDigitalStampReverseInput,
): DocumentDigitalStampReverseRequest {
  const documentName = cleanFilterText(input.documentName);
  const stampId = validateDocumentStampId(input.stampId);
  const reason = cleanFilterText(input.reason);

  if (!documentName) {
    return { status: "error", messageFa: "شناسه مستند معتبر نیست." };
  }

  if (stampId.status === "error") {
    return stampId;
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل بازگشت مهر دیجیتال الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل بازگشت مهر دیجیتال بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    documentName,
    stampId: stampId.id,
    reason,
  };
}

export function validateDocumentClassificationCreateInput(
  input: RawDocumentClassificationCreateInput,
): DocumentClassificationCreateRequest {
  return validateDocumentClassificationFields(input);
}

export function validateDocumentClassificationUpdateInput(
  input: RawDocumentClassificationUpdateInput,
): DocumentClassificationUpdateRequest {
  const classificationId = validateDocumentClassificationId(input.classificationId);
  const fields = validateDocumentClassificationFields(input);
  const reason = cleanFilterText(input.reason);

  if (classificationId.status === "error") {
    return classificationId;
  }

  if (fields.status === "error") {
    return fields;
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل تغییر طبقه‌بندی الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل تغییر طبقه‌بندی بیش از حد مجاز است." };
  }

  return {
    ...fields,
    classificationId: classificationId.id,
    reason,
  };
}

export function validateDocumentClassificationDeleteInput(
  input: RawDocumentClassificationDeleteInput,
): DocumentClassificationDeleteRequest {
  const classificationId = validateDocumentClassificationId(input.classificationId);
  const reason = cleanFilterText(input.reason);

  if (classificationId.status === "error") {
    return classificationId;
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل حذف طبقه‌بندی الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل حذف طبقه‌بندی بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    classificationId: classificationId.id,
    reason,
  };
}

export function validateDocumentFolderCreateInput(input: RawDocumentFolderCreateInput): DocumentFolderCreateRequest {
  const folderPath = validateDocumentFolderPath(input.folderPath);

  if (folderPath.status === "error") {
    return folderPath;
  }

  return {
    status: "ok",
    folderPath: folderPath.path,
  };
}

export function validateDocumentFolderRenameInput(input: RawDocumentFolderRenameInput): DocumentFolderRenameRequest {
  const folderPath = validateDocumentFolderPath(input.folderPath);
  const newFolderPath = validateDocumentFolderPath(input.newFolderPath, "مسیر جدید پوشه الزامی است.");
  const reason = cleanFilterText(input.reason);

  if (folderPath.status === "error") {
    return folderPath;
  }

  if (newFolderPath.status === "error") {
    return newFolderPath;
  }

  if (folderPath.path === newFolderPath.path) {
    return { status: "error", messageFa: "مسیر جدید باید با مسیر فعلی متفاوت باشد." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل تغییر پوشه الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل تغییر پوشه بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    folderPath: folderPath.path,
    newFolderPath: newFolderPath.path,
    reason,
  };
}

export function validateDocumentFolderDeleteInput(input: RawDocumentFolderDeleteInput): DocumentFolderDeleteRequest {
  const folderPath = validateDocumentFolderPath(input.folderPath);
  const reason = cleanFilterText(input.reason);

  if (folderPath.status === "error") {
    return folderPath;
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل حذف پوشه الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل حذف پوشه بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    folderPath: folderPath.path,
    reason,
  };
}

export function validateDocumentCustomViewCreateInput(input: RawDocumentCustomViewCreateInput): DocumentCustomViewCreateRequest {
  return validateDocumentCustomViewFields(input);
}

export function validateDocumentCustomViewUpdateInput(input: RawDocumentCustomViewUpdateInput): DocumentCustomViewUpdateRequest {
  const viewId = normalizeDocumentCustomViewId(input.viewId);
  const fields = validateDocumentCustomViewFields(input);
  const reason = cleanFilterText(input.reason);

  if (!viewId) {
    return { status: "error", messageFa: "شناسه نمای سفارشی معتبر نیست." };
  }

  if (fields.status === "error") {
    return fields;
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل تغییر نمای سفارشی الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل تغییر نمای سفارشی بیش از حد مجاز است." };
  }

  return {
    ...fields,
    viewId,
    reason,
  };
}

export function validateDocumentCustomViewDeleteInput(input: RawDocumentCustomViewDeleteInput): DocumentCustomViewDeleteRequest {
  const viewId = normalizeDocumentCustomViewId(input.viewId);
  const reason = cleanFilterText(input.reason);

  if (!viewId) {
    return { status: "error", messageFa: "شناسه نمای سفارشی معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل حذف نمای سفارشی الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل حذف نمای سفارشی بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    viewId,
    reason,
  };
}

export function validateDocumentFormTemplateCreateInput(
  input: RawDocumentFormTemplateCreateInput,
): DocumentFormTemplateCreateRequest {
  return validateDocumentFormTemplateFields(input);
}

export function validateDocumentFormTemplateUpdateInput(
  input: RawDocumentFormTemplateUpdateInput,
): DocumentFormTemplateUpdateRequest {
  const templateId = validateDocumentFormTemplateId(input.templateId);
  const fields = validateDocumentFormTemplateFields(input);
  const reason = cleanFilterText(input.reason);

  if (templateId.status === "error") {
    return templateId;
  }

  if (fields.status === "error") {
    return fields;
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل تغییر قالب فرم الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل تغییر قالب فرم بیش از حد مجاز است." };
  }

  return {
    ...fields,
    templateId: templateId.id,
    reason,
  };
}

export function validateDocumentFormTemplateRetireInput(
  input: RawDocumentFormTemplateRetireInput,
): DocumentFormTemplateRetireRequest {
  const templateId = validateDocumentFormTemplateId(input.templateId);
  const reason = cleanFilterText(input.reason);

  if (templateId.status === "error") {
    return templateId;
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل بازنشسته کردن قالب فرم الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل بازنشسته کردن قالب فرم بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    templateId: templateId.id,
    reason,
  };
}

function validateDocumentClassificationFields(
  input: RawDocumentClassificationCreateInput,
): DocumentClassificationFieldsValidation {
  const label = cleanFilterText(input.label);
  const scheme = documentClassificationSchemeSchema.safeParse(cleanFilterText(input.scheme));
  const description = cleanFilterText(input.description) ?? null;

  if (!label) {
    return { status: "error", messageFa: "عنوان طبقه‌بندی الزامی است." };
  }

  if (label.length > 120 || /[\u0000-\u001F\u007F]/.test(label)) {
    return { status: "error", messageFa: "عنوان طبقه‌بندی معتبر نیست." };
  }

  if (!scheme.success) {
    return { status: "error", messageFa: "طرح طبقه‌بندی معتبر نیست." };
  }

  if (description && description.length > documentMetadataMaxTextLength) {
    return { status: "error", messageFa: "توضیح طبقه‌بندی نباید بیشتر از ۲۴۰ کاراکتر باشد." };
  }

  return {
    status: "ok",
    label,
    scheme: scheme.data,
    description,
  };
}

function validateDocumentClassificationId(value: string | null | undefined):
  | {
      status: "ok";
      id: string;
    }
  | {
      status: "error";
      messageFa: string;
    } {
  const id = cleanFilterText(value);

  if (!id || id.length > 140 || /[\u0000-\u001F\u007F]/.test(id)) {
    return { status: "error", messageFa: "شناسه طبقه‌بندی معتبر نیست." };
  }

  return { status: "ok", id };
}

function validateDocumentCustomViewFields(input: RawDocumentCustomViewCreateInput): DocumentCustomViewFieldsValidation {
  const label = cleanFilterText(input.label);
  const description = cleanFilterText(input.description) ?? null;
  const filters = normalizeCustomViewSavedFilters(input.filters);

  if (!label) {
    return { status: "error", messageFa: "عنوان نمای سفارشی الزامی است." };
  }

  if (label.length > 80) {
    return { status: "error", messageFa: "عنوان نمای سفارشی نباید بیشتر از ۸۰ کاراکتر باشد." };
  }

  if (description && description.length > documentMetadataMaxTextLength) {
    return { status: "error", messageFa: "توضیح نمای سفارشی نباید بیشتر از ۲۴۰ کاراکتر باشد." };
  }

  if (!hasDocumentCustomViewSavedState(filters)) {
    return { status: "error", messageFa: "برای نمای سفارشی حداقل یک فیلتر یا مرتب‌سازی لازم است." };
  }

  return {
    status: "ok",
    label,
    description,
    filters,
    isShared: normalizeBooleanFlag(input.isShared),
  };
}

function normalizeCustomViewSavedFilters(filters: RawDocumentsListFilters | undefined): DocumentsListFilters {
  const normalized = normalizeDocumentsListFilters(filters);
  const savedFilters = { ...normalized };
  delete savedFilters.view;

  return savedFilters;
}

function hasDocumentCustomViewSavedState(filters: DocumentsListFilters) {
  return Object.keys(filters).some((key) => key !== "view");
}

function validateDocumentFormTemplateFields(
  input: RawDocumentFormTemplateFieldsInput,
): DocumentFormTemplateFieldsValidation {
  const label = cleanFilterText(input.label);
  const description = cleanFilterText(input.description) ?? null;
  const category = documentCategorySchema.safeParse(cleanFilterText(input.category));
  const version = cleanFilterText(input.version);
  const templateStatus = documentFormTemplateStatusSchema.safeParse(cleanFilterText(input.status));
  const sectionLabel = cleanFilterText(input.section);
  const fieldLabel = cleanFilterText(input.fieldLabel);
  const fieldType = documentFormTemplateFieldTypeSchema.safeParse(cleanFilterText(input.fieldType));
  const fieldValidation = cleanFilterText(input.validation) ?? null;
  const visibilityRule = cleanFilterText(input.visibilityRule) ?? null;
  const options = normalizeDocumentFormTemplateOptions(input.optionsText);

  if (!label) {
    return { status: "error", messageFa: "عنوان قالب فرم الزامی است." };
  }

  if (label.length > 120 || /[\u0000-\u001F\u007F]/.test(label)) {
    return { status: "error", messageFa: "عنوان قالب فرم معتبر نیست." };
  }

  if (description && description.length > documentMetadataMaxTextLength) {
    return { status: "error", messageFa: "توضیح قالب فرم نباید بیشتر از ۲۴۰ کاراکتر باشد." };
  }

  if (!category.success) {
    return { status: "error", messageFa: "دسته مستند برای قالب فرم معتبر نیست." };
  }

  if (!version) {
    return { status: "error", messageFa: "نسخه قالب فرم الزامی است." };
  }

  if (version.length > 40 || /[\u0000-\u001F\u007F]/.test(version)) {
    return { status: "error", messageFa: "نسخه قالب فرم معتبر نیست." };
  }

  if (!templateStatus.success) {
    return { status: "error", messageFa: "وضعیت قالب فرم معتبر نیست." };
  }

  if (!sectionLabel) {
    return { status: "error", messageFa: "عنوان بخش قالب فرم الزامی است." };
  }

  if (sectionLabel.length > 120 || /[\u0000-\u001F\u007F]/.test(sectionLabel)) {
    return { status: "error", messageFa: "عنوان بخش قالب فرم معتبر نیست." };
  }

  if (!fieldLabel) {
    return { status: "error", messageFa: "عنوان فیلد قالب فرم الزامی است." };
  }

  if (fieldLabel.length > 120 || /[\u0000-\u001F\u007F]/.test(fieldLabel)) {
    return { status: "error", messageFa: "عنوان فیلد قالب فرم معتبر نیست." };
  }

  if (!fieldType.success) {
    return { status: "error", messageFa: "نوع فیلد قالب فرم معتبر نیست." };
  }

  if (fieldValidation && fieldValidation.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "متن اعتبارسنجی قالب فرم بیش از حد مجاز است." };
  }

  if (visibilityRule && visibilityRule.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "شرط نمایش قالب فرم بیش از حد مجاز است." };
  }

  if (options.status === "error") {
    return options;
  }

  if (fieldType.data === "select" && options.options.length === 0) {
    return { status: "error", messageFa: "برای فیلد انتخابی حداقل یک گزینه لازم است." };
  }

  const sectionId = validateOptionalDocumentFormTemplatePartId(
    input.sectionId,
    "section",
    sectionLabel,
    "شناسه بخش قالب فرم معتبر نیست.",
  );
  const fieldId = validateOptionalDocumentFormTemplatePartId(
    input.fieldId,
    "field",
    fieldLabel,
    "شناسه فیلد قالب فرم معتبر نیست.",
  );

  if (sectionId.status === "error") {
    return sectionId;
  }

  if (fieldId.status === "error") {
    return fieldId;
  }

  return {
    status: "ok",
    label,
    description,
    category: category.data,
    version,
    templateStatus: templateStatus.data,
    sections: [
      {
        id: sectionId.id,
        label: sectionLabel,
        fields: [
          {
            id: fieldId.id,
            label: fieldLabel,
            type: fieldType.data,
            required: normalizeBooleanFlag(input.required),
            validation: fieldValidation,
            options: options.options,
            visibilityRule,
          },
        ],
      },
    ],
  };
}

function validateDocumentFormTemplateId(value: string | null | undefined): DocumentFormTemplateIdValidation {
  const id = cleanFilterText(value);

  if (!id || id.length > 100 || !documentFormTemplateIdPattern.test(id)) {
    return { status: "error", messageFa: "شناسه قالب فرم معتبر نیست." };
  }

  return { status: "ok", id };
}

function validateOptionalDocumentFormTemplatePartId(
  value: string | null | undefined,
  prefix: "field" | "section",
  fallbackLabel: string,
  invalidMessageFa: string,
): DocumentFormTemplateIdValidation {
  const id = cleanFilterText(value) ?? buildDocumentFormTemplatePartId(prefix, fallbackLabel);

  if (!id || id.length > 100 || !documentFormTemplateIdPattern.test(id)) {
    return { status: "error", messageFa: invalidMessageFa };
  }

  return { status: "ok", id };
}

function buildDocumentFormTemplatePartId(prefix: "field" | "section", label: string) {
  const ascii = normalizeDigits(label)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  if (ascii) {
    return `${prefix}-${ascii}`;
  }

  const encoded = Array.from(label)
    .slice(0, 16)
    .map((char) => char.charCodeAt(0).toString(36))
    .join("-");

  return encoded ? `${prefix}-${encoded}` : `${prefix}-1`;
}

function normalizeDocumentFormTemplateOptions(value: string | null | undefined):
  | {
      status: "ok";
      options: string[];
    }
  | {
      status: "error";
      messageFa: string;
    } {
  const options = Array.from(
    new Set(
      (value ?? "")
        .split(/[\n,،]+/)
        .map((option) => option.trim())
        .filter(Boolean),
    ),
  );

  if (options.length > documentFormTemplateMaxOptions) {
    return { status: "error", messageFa: "تعداد گزینه‌های قالب فرم بیش از حد مجاز است." };
  }

  if (options.some((option) => option.length > documentFormTemplateMaxOptionLength || /[\u0000-\u001F\u007F]/.test(option))) {
    return { status: "error", messageFa: "گزینه‌های قالب فرم معتبر نیستند." };
  }

  return { status: "ok", options };
}

function validateDocumentBatchUploadFiles(
  files: RawDocumentBatchUploadInput["files"],
):
  | {
      status: "ok";
      files: Array<{
        fileName: string;
        fileSize: number;
        extension: (typeof documentAllowedExtensions)[number];
      }>;
    }
  | {
      status: "error";
      messageFa: string;
    } {
  const normalizedFiles = (files ?? []).map((file) => {
    const fileName = cleanFilterText(file.fileName);
    const fileSize = typeof file.fileSize === "number" ? file.fileSize : 0;
    const extension = extractExtension(fileName ?? "");

    return {
      fileName,
      fileSize,
      extension,
    };
  });

  if (normalizedFiles.length === 0) {
    return { status: "error", messageFa: "انتخاب حداقل یک فایل برای ورود گروهی الزامی است." };
  }

  if (normalizedFiles.length > documentMaxBatchUploadFiles) {
    return { status: "error", messageFa: "تعداد فایل‌های ورود گروهی بیش از حد مجاز است." };
  }

  if (normalizedFiles.some((file) => !file.fileName || file.fileSize <= 0)) {
    return { status: "error", messageFa: "همه فایل‌های ورود گروهی باید نام و حجم معتبر داشته باشند." };
  }

  if (normalizedFiles.some((file) => file.fileSize > documentMaxUploadBytes)) {
    return { status: "error", messageFa: "حجم هر فایل ورود گروهی نباید بیشتر از ۲۵ مگابایت باشد." };
  }

  const totalSize = normalizedFiles.reduce((sum, file) => sum + file.fileSize, 0);
  if (totalSize > documentMaxBatchUploadBytes) {
    return { status: "error", messageFa: "حجم کل ورود گروهی بیش از حد مجاز است." };
  }

  if (normalizedFiles.some((file) => !isAllowedExtension(file.extension))) {
    return { status: "error", messageFa: "نوع یکی از فایل‌های ورود گروهی مجاز نیست." };
  }

  return {
    status: "ok",
    files: normalizedFiles.map((file) => ({
      fileName: file.fileName as string,
      fileSize: file.fileSize,
      extension: file.extension as (typeof documentAllowedExtensions)[number],
    })),
  };
}

function validateDocumentStampId(value: string | null | undefined) {
  const id = cleanFilterText(value);

  if (!id || id.length > 140 || /[\u0000-\u001F\u007F]/.test(id)) {
    return { status: "error" as const, messageFa: "شناسه مهر دیجیتال معتبر نیست." };
  }

  return { status: "ok" as const, id };
}

function validateDocumentMetadataFields(input: RawDocumentCreateInput): MetadataFieldsValidation {
  const title = cleanFilterText(input.title);
  const owner = cleanFilterText(input.owner);
  const department = cleanFilterText(input.department);
  const folder = cleanFilterText(input.folder);
  const classification = cleanFilterText(input.classification);
  const description = cleanFilterText(input.description);
  const category = documentCategorySchema.safeParse(cleanFilterText(input.category));

  if (!title) {
    return { status: "error", messageFa: "عنوان مستند الزامی است." };
  }

  if (!category.success) {
    return { status: "error", messageFa: "دسته مستند معتبر نیست." };
  }

  if (!owner || !department || !folder || !classification || !description) {
    return { status: "error", messageFa: "تکمیل مالک، واحد، پوشه، طبقه‌بندی و توضیح الزامی است." };
  }

  const project = cleanFilterText(input.project) ?? null;
  const relatedRecord = cleanFilterText(input.relatedRecord) ?? null;
  const impactNote = cleanFilterText(input.impactNote) ?? null;
  const tags = parseTags(input.tagsText);
  const shortTextValues = [title, owner, department, project, folder, classification, relatedRecord].filter(isStringValue);

  if (shortTextValues.some((value) => value.length > documentMetadataMaxTextLength)) {
    return { status: "error", messageFa: "طول فیلدهای فراداده بیش از حد مجاز است." };
  }

  if (description.length > documentMetadataMaxLongTextLength || (impactNote?.length ?? 0) > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول توضیحات فراداده بیش از حد مجاز است." };
  }

  if (tags.length > documentMetadataMaxTags || tags.some((tag) => tag.length > documentMetadataMaxTagLength)) {
    return { status: "error", messageFa: "برچسب‌های مستند بیش از حد مجاز هستند." };
  }

  return {
    status: "ok",
    title,
    category: category.data,
    owner,
    department,
    project,
    folder,
    classification,
    tags,
    description,
    relatedRecord,
    impactNote,
  };
}

function validateArchiveStateFields(
  input: Pick<RawDocumentArchiveStateInput, "archiveState" | "retentionAt" | "reason">,
): ArchiveStateFieldsValidation {
  const archiveState = documentArchiveStateSchema.safeParse(cleanFilterText(input.archiveState));
  const reason = cleanFilterText(input.reason);
  const retentionAt = normalizeArchiveRetentionDate(input.retentionAt);

  if (!archiveState.success) {
    return { status: "error", messageFa: "وضعیت بایگانی معتبر نیست." };
  }

  if (!reason) {
    return { status: "error", messageFa: "دلیل تغییر وضعیت بایگانی الزامی است." };
  }

  if (retentionAt === undefined) {
    return { status: "error", messageFa: "تاریخ نگهداری معتبر نیست." };
  }

  if (archiveState.data !== "legal_hold" && retentionAt === null) {
    return { status: "error", messageFa: "تاریخ نگهداری برای این وضعیت بایگانی الزامی است." };
  }

  if (reason.length > documentMetadataMaxLongTextLength) {
    return { status: "error", messageFa: "طول دلیل تغییر وضعیت بایگانی بیش از حد مجاز است." };
  }

  return {
    status: "ok",
    archiveState: archiveState.data,
    retentionAt,
    reason,
  };
}

function normalizeDocumentNameList(value: string | string[] | null | undefined) {
  const values = Array.isArray(value) ? value : [value ?? ""];

  return Array.from(
    new Set(
      values
        .flatMap((item) => item.split(","))
        .map((item) => item.trim())
        .filter((item) => /^(?=.*[A-Za-z0-9])[A-Za-z0-9_.-]+$/.test(item)),
    ),
  ).slice(0, 100);
}

function extractExtension(fileName: string) {
  const parts = fileName.toLowerCase().split(".");
  return parts.length > 1 ? parts.at(-1) : undefined;
}

function isAllowedExtension(value: string | undefined): value is (typeof documentAllowedExtensions)[number] {
  return Boolean(value && documentAllowedExtensions.includes(value as (typeof documentAllowedExtensions)[number]));
}

function isStringValue(value: string | null): value is string {
  return typeof value === "string";
}

function parseTags(value: string | null | undefined) {
  return Array.from(
    new Set(
      (value ?? "")
        .split(/[,،\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

function extractDocumentCommentMentions(value: string) {
  const matches = value.match(/@[A-Za-z0-9._-]{2,80}/g) ?? [];
  return Array.from(new Set(matches.map((mention) => mention.slice(1)))).slice(0, 20);
}

function normalizeArchiveRetentionDate(value: string | null | undefined) {
  const cleaned = cleanFilterText(typeof value === "string" ? normalizeDigits(value) : value);

  if (!cleaned) {
    return null;
  }

  const datePart = cleaned.match(/^(\d{4}-\d{2}-\d{2})(?:[T\s].*)?$/)?.[1];
  if (!datePart) {
    return undefined;
  }

  const date = new Date(`${datePart}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== datePart) {
    return undefined;
  }

  return datePart;
}

function normalizeOptionalDateFilter(value: string | null | undefined) {
  const normalized = normalizeArchiveRetentionDate(value);
  return typeof normalized === "string" ? normalized : undefined;
}

function normalizeBooleanFlag(value: boolean | string | null | undefined) {
  if (typeof value === "boolean") {
    return value;
  }

  return value === "1" || value === "true";
}
