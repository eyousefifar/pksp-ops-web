import type {
  DocumentArchiveStateUpdate,
  DocumentBatchUploadRequest,
  DocumentCommentCreateRequest,
  DocumentCommentResolveRequest,
  DocumentClassificationCreateRequest,
  DocumentClassificationDeleteRequest,
  DocumentClassificationUpdateRequest,
  DocumentCreateRequest,
  DocumentCustomViewCreateRequest,
  DocumentCustomViewDeleteRequest,
  DocumentCustomViewUpdateRequest,
  DocumentDigitalStampApplyRequest,
  DocumentDigitalStampReverseRequest,
  DocumentFinalStatusUpdate,
  DocumentFolderCreateRequest,
  DocumentFolderDeleteRequest,
  DocumentFolderRenameRequest,
  DocumentFormTemplateCreateRequest,
  DocumentFormTemplateRetireRequest,
  DocumentFormTemplateUpdateRequest,
  DocumentMetadataUpdate,
  DocumentOcrRequest,
  DocumentRetentionDisposalRequest,
  DocumentShareRequest,
  DocumentShareRevokeRequest,
  DocumentVersionRestore,
  DocumentsExportFormat,
  DocumentsArchiveStateUpdate,
  DocumentsListFilters,
  DocumentsTagsUpdate,
} from "@/domains/documents/model";

export const documentsFrappeMethods = {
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
} as const;

export function buildDocumentsListPayload(filters: DocumentsListFilters = {}) {
  return filters;
}

export function buildDocumentsExportPayload({
  filters = {},
  format = "csv",
  names = [],
}: {
  filters?: DocumentsListFilters;
  format?: DocumentsExportFormat;
  names?: string[];
} = {}) {
  return {
    filters,
    format,
    ...(names.length > 0 ? { names } : {}),
  };
}

export function buildDocumentDetailPayload(name: string) {
  return { name };
}

export function buildDocumentDownloadPayload({ name, version }: { name: string; version?: string | null }) {
  return { name, version };
}

export function buildDocumentPreviewPayload({ name, version }: { name: string; version?: string | null }) {
  return { name, version };
}

export function buildDocumentDownloadAuditPayload({ name, version }: { name: string; version?: string | null }) {
  return { name, version };
}

export function buildDocumentSharePayload(share: Extract<DocumentShareRequest, { status: "ok" }>) {
  return {
    name: share.documentName,
    recipient: share.recipient,
    expires_at: share.expiresAt,
    message: share.message,
  };
}

export function buildDocumentShareRevokePayload(revoke: Extract<DocumentShareRevokeRequest, { status: "ok" }>) {
  return {
    name: revoke.documentName,
    share_id: revoke.shareId,
    reason: revoke.reason,
  };
}

export function buildDocumentFolderCreatePayload(folder: Extract<DocumentFolderCreateRequest, { status: "ok" }>) {
  return {
    path: folder.folderPath,
  };
}

export function buildDocumentFolderRenamePayload(folder: Extract<DocumentFolderRenameRequest, { status: "ok" }>) {
  return {
    path: folder.folderPath,
    new_path: folder.newFolderPath,
    reason: folder.reason,
  };
}

export function buildDocumentFolderDeletePayload(folder: Extract<DocumentFolderDeleteRequest, { status: "ok" }>) {
  return {
    path: folder.folderPath,
    reason: folder.reason,
  };
}

export function buildDocumentCustomViewCreatePayload(view: Extract<DocumentCustomViewCreateRequest, { status: "ok" }>) {
  return {
    label: view.label,
    description: view.description,
    filters: view.filters,
    is_shared: view.isShared,
  };
}

export function buildDocumentCustomViewUpdatePayload(view: Extract<DocumentCustomViewUpdateRequest, { status: "ok" }>) {
  return {
    view_id: view.viewId,
    label: view.label,
    description: view.description,
    filters: view.filters,
    is_shared: view.isShared,
    reason: view.reason,
  };
}

export function buildDocumentCustomViewDeletePayload(view: Extract<DocumentCustomViewDeleteRequest, { status: "ok" }>) {
  return {
    view_id: view.viewId,
    reason: view.reason,
  };
}

export function buildDocumentFormTemplateCreatePayload(template: Extract<DocumentFormTemplateCreateRequest, { status: "ok" }>) {
  return {
    template: buildDocumentFormTemplatePayload(template),
  };
}

export function buildDocumentFormTemplateUpdatePayload(template: Extract<DocumentFormTemplateUpdateRequest, { status: "ok" }>) {
  return {
    template_id: template.templateId,
    template: buildDocumentFormTemplatePayload(template),
    reason: template.reason,
  };
}

export function buildDocumentFormTemplateRetirePayload(template: Extract<DocumentFormTemplateRetireRequest, { status: "ok" }>) {
  return {
    template_id: template.templateId,
    reason: template.reason,
  };
}

function buildDocumentFormTemplatePayload(
  template: Extract<DocumentFormTemplateCreateRequest | DocumentFormTemplateUpdateRequest, { status: "ok" }>,
) {
  return {
    label: template.label,
    description: template.description,
    category: template.category,
    version: template.version,
    status: template.templateStatus,
    sections: template.sections.map((section) => ({
      section_id: section.id,
      label: section.label,
      fields: section.fields.map((field) => ({
        field_id: field.id,
        label: field.label,
        field_type: field.type,
        required: field.required,
        validation: field.validation,
        options: field.options,
        visibility_rule: field.visibilityRule,
      })),
    })),
  };
}

export function buildDocumentMetadataPayload(metadata: Extract<DocumentMetadataUpdate, { status: "ok" }>) {
  return {
    name: metadata.documentName,
    metadata: {
      title: metadata.title,
      category: metadata.category,
      owner: metadata.owner,
      department: metadata.department,
      project: metadata.project,
      folder: metadata.folder,
      classification: metadata.classification,
      tags: metadata.tags,
      description: metadata.description,
      related_record: metadata.relatedRecord,
      impact_note: metadata.impactNote,
    },
  };
}

export function buildDocumentCreatePayload(document: Extract<DocumentCreateRequest, { status: "ok" }>) {
  return {
    metadata: {
      title: document.title,
      category: document.category,
      owner: document.owner,
      department: document.department,
      project: document.project,
      folder: document.folder,
      classification: document.classification,
      tags: document.tags,
      description: document.description,
      related_record: document.relatedRecord,
      impact_note: document.impactNote,
      final_status: document.initialFinalStatus,
      archive_state: document.initialArchiveState,
    },
  };
}

export function buildDocumentBatchUploadMetadataPayload(upload: Extract<DocumentBatchUploadRequest, { status: "ok" }>) {
  return {
    title_prefix: upload.titlePrefix,
    naming_mode: upload.namingMode,
    metadata: {
      // QA-021: ERPNext validates metadata.title before processing batch files.
      title: upload.titlePrefix,
      category: upload.category,
      owner: upload.owner,
      department: upload.department,
      project: upload.project,
      folder: upload.folder,
      classification: upload.classification,
      tags: upload.tags,
      description: upload.description,
      related_record: upload.relatedRecord,
      impact_note: upload.impactNote,
      final_status: "draft",
      archive_state: "active",
    },
    reason: upload.reason,
    files: upload.files.map((file) => ({
      file_name: file.fileName,
      file_size: file.fileSize,
      extension: file.extension,
    })),
  };
}

export function buildDocumentArchiveStatePayload(archiveStateUpdate: Extract<DocumentArchiveStateUpdate, { status: "ok" }>) {
  return {
    name: archiveStateUpdate.documentName,
    archive_state: archiveStateUpdate.archiveState,
    retention_at: archiveStateUpdate.retentionAt,
    reason: archiveStateUpdate.reason,
  };
}

export function buildDocumentRetentionDisposalPayload(request: Extract<DocumentRetentionDisposalRequest, { status: "ok" }>) {
  return {
    name: request.documentName,
    archive_state: request.archiveState,
    retention_at: request.retentionAt,
    reason: request.reason,
  };
}

export function buildDocumentFinalStatusPayload(finalStatusUpdate: Extract<DocumentFinalStatusUpdate, { status: "ok" }>) {
  return {
    name: finalStatusUpdate.documentName,
    final_status: finalStatusUpdate.finalStatus,
    reason: finalStatusUpdate.reason,
  };
}

export function buildDocumentVersionRestorePayload(versionRestore: Extract<DocumentVersionRestore, { status: "ok" }>) {
  return {
    name: versionRestore.documentName,
    version_id: versionRestore.versionId,
    version: versionRestore.versionLabel,
    reason: versionRestore.reason,
  };
}

export function buildDocumentsArchiveStatePayload(archiveStateUpdate: Extract<DocumentsArchiveStateUpdate, { status: "ok" }>) {
  return {
    names: archiveStateUpdate.documentNames,
    archive_state: archiveStateUpdate.archiveState,
    retention_at: archiveStateUpdate.retentionAt,
    reason: archiveStateUpdate.reason,
  };
}

export function buildDocumentsTagsPayload(tagsUpdate: Extract<DocumentsTagsUpdate, { status: "ok" }>) {
  return {
    names: tagsUpdate.documentNames,
    mode: tagsUpdate.mode,
    tags: tagsUpdate.tags,
    reason: tagsUpdate.reason,
  };
}

export function buildDocumentCommentCreatePayload(comment: Extract<DocumentCommentCreateRequest, { status: "ok" }>) {
  return {
    name: comment.documentName,
    body: comment.body,
    mentions: comment.mentions,
  };
}

export function buildDocumentCommentResolvePayload(comment: Extract<DocumentCommentResolveRequest, { status: "ok" }>) {
  return {
    name: comment.documentName,
    comment_id: comment.commentId,
    reason: comment.reason,
  };
}

export function buildDocumentOcrRequestPayload(request: Extract<DocumentOcrRequest, { status: "ok" }>) {
  return {
    name: request.documentName,
    reason: request.reason,
  };
}

export function buildDocumentDigitalStampApplyPayload(stamp: Extract<DocumentDigitalStampApplyRequest, { status: "ok" }>) {
  return {
    name: stamp.documentName,
    stamp_id: stamp.stampId,
    retention_at: stamp.retentionAt,
    reason: stamp.reason,
  };
}

export function buildDocumentDigitalStampReversePayload(stamp: Extract<DocumentDigitalStampReverseRequest, { status: "ok" }>) {
  return {
    name: stamp.documentName,
    stamp_id: stamp.stampId,
    reason: stamp.reason,
  };
}

export function buildDocumentClassificationCreatePayload(
  classification: Extract<DocumentClassificationCreateRequest, { status: "ok" }>,
) {
  return {
    label: classification.label,
    scheme: classification.scheme,
    description: classification.description,
  };
}

export function buildDocumentClassificationUpdatePayload(
  classification: Extract<DocumentClassificationUpdateRequest, { status: "ok" }>,
) {
  return {
    classification_id: classification.classificationId,
    label: classification.label,
    scheme: classification.scheme,
    description: classification.description,
    reason: classification.reason,
  };
}

export function buildDocumentClassificationDeletePayload(
  classification: Extract<DocumentClassificationDeleteRequest, { status: "ok" }>,
) {
  return {
    classification_id: classification.classificationId,
    reason: classification.reason,
  };
}
