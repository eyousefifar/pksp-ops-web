import {
  buildDocumentEditableMetadataFields,
  type DocumentClassificationSummary,
  type DocumentDetail,
  type DocumentCustomView,
  type DocumentSortField,
  type DocumentFolder,
  type DocumentTagSummary,
  normalizeDocumentsListFilters,
  type DocumentsList,
  type DocumentsListFilters,
  type RawDocumentsListFilters,
} from "@/domains/documents/model";

export const documentFixtures: DocumentsList["documents"] = [
  {
    name: "DOC-0008",
    title: "صورتجلسه کمیته خرید",
    category: "meeting",
    owner: "دبیرخانه",
    department: "واحد اداری",
    project: null,
    folder: "جلسات / خرید",
    classification: "داخلی",
    tags: ["جلسه", "خرید", "مصوبه"],
    finalStatus: "in_review",
    archiveState: "active",
    version: "v1.2",
    fileType: "PDF",
    fileSizeLabel: "۲.۴ MB",
    updatedAt: "2026-06-02T09:15:00+03:30",
    retentionAt: "2031-06-02T00:00:00+03:30",
    href: "/documents/DOC-0008",
    capabilities: {
      canDownload: false,
      canExport: false,
      canChangeArchiveState: false,
      canUpdateTags: false,
    },
  },
  {
    name: "DOC-0012",
    title: "پیوست فنی قرارداد پمپ‌ها",
    category: "technical",
    owner: "مدیر پروژه",
    department: "فنی و مهندسی",
    project: "پروژه مخزن شرق",
    folder: "پروژه‌ها / مخزن شرق",
    classification: "محرمانه داخلی",
    tags: ["فنی", "قرارداد", "پمپ"],
    finalStatus: "final",
    archiveState: "active",
    version: "v3.0",
    fileType: "DOCX",
    fileSizeLabel: "۱.۱ MB",
    updatedAt: "2026-06-01T16:20:00+03:30",
    retentionAt: "2036-06-01T00:00:00+03:30",
    href: "/documents/DOC-0012",
    capabilities: {
      canDownload: false,
      canExport: false,
      canChangeArchiveState: false,
      canUpdateTags: false,
    },
  },
  {
    name: "DOC-0021",
    title: "فاکتور پرداخت پیمانکار شرق",
    category: "financial",
    owner: "مدیر مالی",
    department: "مالی",
    project: "پروژه مخزن شرق",
    folder: "مالی / پرداخت‌ها",
    classification: "محرمانه",
    tags: ["فاکتور", "پرداخت", "پیمانکار"],
    finalStatus: "final",
    archiveState: "semi_active",
    version: "v1.0",
    fileType: "XLSX",
    fileSizeLabel: "۶۴۰ KB",
    updatedAt: "2026-05-30T11:45:00+03:30",
    retentionAt: "2033-05-30T00:00:00+03:30",
    href: "/documents/DOC-0021",
    capabilities: {
      canDownload: false,
      canExport: false,
      canChangeArchiveState: false,
      canUpdateTags: false,
    },
  },
  {
    name: "DOC-0030",
    title: "دستورالعمل کنترل مستندات",
    category: "policy",
    owner: "مسئول کنترل مستندات",
    department: "تضمین کیفیت",
    project: null,
    folder: "دستورالعمل‌ها / سازمانی",
    classification: "عمومی داخلی",
    tags: ["DCC", "کیفیت", "نسخه"],
    finalStatus: "final",
    archiveState: "legal_hold",
    version: "v2.4",
    fileType: "PDF",
    fileSizeLabel: "۳.۸ MB",
    updatedAt: "2026-05-28T14:10:00+03:30",
    retentionAt: null,
    href: "/documents/DOC-0030",
    capabilities: {
      canDownload: false,
      canExport: false,
      canChangeArchiveState: false,
      canUpdateTags: false,
    },
  },
];

const draftDocumentFixture = {
  name: "DOC-0042",
  title: "سند کنترل کیفیت",
  category: "policy",
  owner: "تضمین کیفیت",
  department: "کیفیت",
  project: null,
  folder: "دستورالعمل‌ها",
  classification: "داخلی",
  tags: ["کیفیت", "سند"],
  finalStatus: "draft",
  archiveState: "active",
  version: "ثبت نشده",
  fileType: "بدون فایل",
  fileSizeLabel: "بدون فایل",
  updatedAt: "2026-06-03T10:30:00+03:30",
  retentionAt: "2031-06-03T00:00:00+03:30",
  href: "/documents/DOC-0042",
  capabilities: {
    canDownload: false,
    canExport: false,
    canChangeArchiveState: false,
    canUpdateTags: false,
  },
} satisfies DocumentsList["documents"][number];

const documentCustomViewDefinitions: Array<Omit<DocumentCustomView, "documentCount">> = [
  {
    id: "purchase-review",
    label: "بازبینی خرید",
    description: "صورتجلسه‌ها و مصوبه‌های خرید که نیاز به پیگیری دارند.",
    filters: {
      tag: "خرید",
      sortBy: "updatedAt",
      sortDir: "desc",
    },
    isDefault: false,
    isShared: true,
  },
  {
    id: "finance-active",
    label: "مالی فعال",
    description: "اسناد مالی نیمه‌فعال که باید در دوره نگهداری بمانند.",
    filters: {
      category: "financial",
      archiveState: "semi_active",
      classification: "محرمانه",
      sortBy: "updatedAt",
      sortDir: "desc",
    },
    isDefault: false,
    isShared: true,
  },
  {
    id: "legal-hold",
    label: "توقف حقوقی",
    description: "مستنداتی که نگهداری حقوقی یا محدودیت حذف دارند.",
    filters: {
      archiveState: "legal_hold",
      sortBy: "updatedAt",
      sortDir: "desc",
    },
    isDefault: false,
    isShared: false,
  },
];

export function buildDocumentsFixture(filters: RawDocumentsListFilters = {}): DocumentsList {
  const normalizedFilters = applyDocumentCustomViewFilters(normalizeDocumentsListFilters(filters));

  return {
    source: "fixture",
    generatedAt: "2026-06-02T12:00:00.000Z",
    filters: normalizedFilters,
    canManageFolders: false,
    canManageCustomViews: false,
    canManageClassifications: false,
    canManageFormTemplates: false,
    canBatchUpload: false,
    customViews: buildDocumentCustomViews(documentFixtures),
    formTemplates: buildDocumentFormTemplates(),
    folders: buildDocumentFolders(documentFixtures),
    tags: buildDocumentTags(documentFixtures),
    classifications: buildDocumentClassifications(documentFixtures),
    documents: applySort(applyFilters(documentFixtures, normalizedFilters), normalizedFilters),
  };
}

export function buildDocumentDetailFixture(name: string): DocumentDetail | null {
  const document = [...documentFixtures, draftDocumentFixture].find((item) => item.name === name);

  if (!document) {
    return null;
  }

  return {
    source: "fixture",
    generatedAt: "2026-06-02T12:20:00.000Z",
    document: {
      ...document,
      description: detailDescriptions[document.name] ?? "فراداده مستند برای کنترل نسخه، بایگانی و بازیابی امن.",
      relatedRecord: document.name === "DOC-0008" ? "MEET-0004" : document.project,
      impactNote: document.archiveState === "legal_hold" ? "این مستند تحت توقف حقوقی است و حذف یا جایگزینی آن نیازمند مجوز است." : null,
      canUploadVersion: false,
      canDownload: false,
      canEditMetadata: false,
      canChangeArchiveState: false,
      canChangeFinalStatus: false,
      canRestoreVersion: false,
      canShareDocument: false,
      canRevokeDocumentShare: false,
      canCommentDocument: false,
      canResolveDocumentComment: false,
      canRequestOcr: false,
      canApplyDigitalStamp: false,
      canReverseDigitalStamp: false,
      canRequestRetentionDisposal: false,
      editableMetadataFields: buildDocumentEditableMetadataFields(false),
      versions: buildVersions(document),
      activity: buildActivity(document),
      workflowHistory: buildWorkflowHistory(document),
      shares: buildShares(document),
      comments: buildComments(document),
      ocr: buildOcr(document),
      digitalStamps: buildDigitalStamps(),
      appliedDigitalStamp: buildAppliedDigitalStamp(document),
      coEditing: buildCoEditing(document),
    },
  };
}

function applyFilters(items: DocumentsList["documents"], filters: DocumentsListFilters) {
  return items.filter((item) => {
    const matchesCategory = !filters.category || item.category === filters.category;
    const matchesArchiveState = !filters.archiveState || item.archiveState === filters.archiveState;
    const matchesOwner = !filters.owner || item.owner.includes(filters.owner);
    const matchesFolder = !filters.folder || item.folder === filters.folder;
    const matchesTag = !filters.tag || item.tags.includes(filters.tag);
    const matchesClassification = !filters.classification || item.classification === filters.classification;
    const retentionDate = item.retentionAt?.slice(0, 10) ?? null;
    const matchesRetentionFrom = !filters.retentionFrom || Boolean(retentionDate && retentionDate >= filters.retentionFrom);
    const matchesRetentionTo = !filters.retentionTo || Boolean(retentionDate && retentionDate <= filters.retentionTo);
    const query = filters.query?.trim();
    const matchesQuery =
      !query ||
      item.name.includes(query) ||
      item.title.includes(query) ||
      item.owner.includes(query) ||
      item.department.includes(query) ||
      item.project?.includes(query) ||
      item.folder.includes(query) ||
      item.classification.includes(query) ||
      item.tags.some((tag) => tag.includes(query));

    return matchesCategory && matchesArchiveState && matchesOwner && matchesFolder && matchesTag && matchesClassification && matchesRetentionFrom && matchesRetentionTo && matchesQuery;
  });
}

function applyDocumentCustomViewFilters(filters: DocumentsListFilters): DocumentsListFilters {
  if (!filters.view) {
    return filters;
  }

  const customView = documentCustomViewDefinitions.find((view) => view.id === filters.view);

  if (!customView) {
    return filters;
  }

  return {
    ...customView.filters,
    ...filters,
    view: filters.view,
  };
}

function buildDocumentCustomViews(items: DocumentsList["documents"]): DocumentCustomView[] {
  return documentCustomViewDefinitions.map((view) => ({
    ...view,
    documentCount: applyFilters(items, view.filters).length,
  }));
}

function buildDocumentFolders(items: DocumentsList["documents"]): DocumentFolder[] {
  const counts = new Map<string, number>();

  for (const item of items) {
    counts.set(item.folder, (counts.get(item.folder) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([path, documentCount]) => ({
      path,
      label: path.split("/").at(-1)?.trim() || path,
      documentCount,
    }))
    .sort((first, second) => first.path.localeCompare(second.path, "fa"));
}

function buildDocumentTags(items: DocumentsList["documents"]): DocumentTagSummary[] {
  const counts = new Map<string, number>();

  for (const item of items) {
    for (const tag of item.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([label, documentCount]) => ({
      label,
      documentCount,
    }))
    .sort((first, second) => first.label.localeCompare(second.label, "fa"));
}

function buildDocumentClassifications(items: DocumentsList["documents"]): DocumentClassificationSummary[] {
  const counts = new Map<string, number>();

  for (const item of items) {
    counts.set(item.classification, (counts.get(item.classification) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([label, documentCount]) => ({
      id: label,
      label,
      scheme: inferClassificationScheme(label),
      documentCount,
    }))
    .sort((first, second) => first.label.localeCompare(second.label, "fa"));
}

function buildDocumentFormTemplates(): DocumentsList["formTemplates"] {
  return [
    {
      id: "purchase-committee-minutes",
      label: "فرم صورتجلسه کمیته خرید",
      description: "قالب ثبت صورتجلسه، مصوبه‌ها و پیگیری‌های خرید پیش از ایجاد مستند نهایی.",
      category: "meeting",
      version: "v1.1",
      status: "active",
      updatedAt: "2026-06-03T09:45:00+03:30",
      documentCount: 1,
      sections: [
        {
          id: "meeting-summary",
          label: "مشخصات جلسه",
          fields: [
            {
              id: "meeting_date",
              label: "تاریخ جلسه",
              type: "date",
              required: true,
              validation: "YYYY-MM-DD",
              options: [],
              visibilityRule: null,
            },
            {
              id: "secretariat_owner",
              label: "مسئول دبیرخانه",
              type: "user",
              required: true,
              validation: null,
              options: [],
              visibilityRule: null,
            },
          ],
        },
        {
          id: "approval-items",
          label: "مصوبه‌ها",
          fields: [
            {
              id: "approval_summary",
              label: "خلاصه مصوبه",
              type: "textarea",
              required: true,
              validation: "حداکثر ۲۰۰۰ کاراکتر",
              options: [],
              visibilityRule: null,
            },
            {
              id: "requires_follow_up",
              label: "نیازمند پیگیری",
              type: "checkbox",
              required: false,
              validation: null,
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
    {
      id: "contract-technical-appendix",
      label: "فرم پیوست فنی قرارداد",
      description: "قالب کنترل فیلدهای فنی، پروژه، فایل پیوست و طبقه‌بندی قبل از ثبت مستند قرارداد.",
      category: "technical",
      version: "v1.0",
      status: "draft",
      updatedAt: "2026-06-01T11:20:00+03:30",
      documentCount: 0,
      sections: [
        {
          id: "technical-context",
          label: "زمینه فنی",
          fields: [
            {
              id: "project_code",
              label: "کد پروژه",
              type: "project",
              required: true,
              validation: null,
              options: [],
              visibilityRule: null,
            },
            {
              id: "risk_level",
              label: "سطح ریسک",
              type: "select",
              required: true,
              validation: null,
              options: ["کم", "متوسط", "زیاد"],
              visibilityRule: null,
            },
          ],
        },
      ],
    },
  ];
}

function inferClassificationScheme(label: string): DocumentClassificationSummary["scheme"] {
  if (label.includes("/") || label.includes("+")) {
    return "composite";
  }

  return "subject";
}

function applySort(items: DocumentsList["documents"], filters: DocumentsListFilters) {
  const sortBy = filters.sortBy;

  if (!sortBy) {
    return items;
  }

  const direction = filters.sortDir === "desc" ? -1 : 1;

  return [...items].sort((first, second) => {
    const comparison = compareDocumentSortValues(getDocumentSortValue(first, sortBy), getDocumentSortValue(second, sortBy));

    if (comparison !== 0) {
      return comparison * direction;
    }

    return first.name.localeCompare(second.name, "fa");
  });
}

function getDocumentSortValue(document: DocumentsList["documents"][number], field: DocumentSortField) {
  return document[field];
}

function compareDocumentSortValues(first: string | null, second: string | null) {
  if (first === null && second === null) {
    return 0;
  }

  if (first === null) {
    return 1;
  }

  if (second === null) {
    return -1;
  }

  return first.localeCompare(second, "fa", { numeric: true });
}

const detailDescriptions: Record<string, string> = {
  "DOC-0008": "صورتجلسه رسمی کمیته خرید با مصوبه‌های قابل پیگیری و ارتباط با اقدامات بعدی.",
  "DOC-0012": "پیوست فنی قرارداد پمپ‌ها شامل مشخصات، الزامات اجرایی و کنترل‌های تحویل.",
  "DOC-0021": "فایل مالی مرتبط با پرداخت پیمانکار شرق و مستندات پشتیبان پرداخت.",
  "DOC-0030": "دستورالعمل کنترل مستندات برای نگهداری، نسخه‌بندی و بایگانی فایل‌های سازمانی.",
  "DOC-0042": "فراداده اولیه مستند ثبت شده و آماده دریافت نسخه اول فایل است.",
};

function buildVersions(document: DocumentsList["documents"][number]): DocumentDetail["document"]["versions"] {
  if (document.name === "DOC-0042") {
    return [];
  }

  return [
    {
      id: `${document.name}-current`,
      version: document.version,
      fileName: `${document.name}.${document.fileType.toLowerCase()}`,
      fileType: document.fileType,
      fileSizeLabel: document.fileSizeLabel,
      author: document.owner,
      uploadedAt: document.updatedAt,
      comment: "نسخه جاری مستند",
      isCurrent: true,
      scanStatus: "clean",
      previewHref: buildPreviewHref(document.name, document.version, document.fileType),
      downloadHref: `/api/documents/${encodeURIComponent(document.name)}/download?version=${encodeURIComponent(document.version)}`,
    },
    {
      id: `${document.name}-previous`,
      version: "v1.0",
      fileName: `${document.name}-previous.${document.fileType.toLowerCase()}`,
      fileType: document.fileType,
      fileSizeLabel: document.fileSizeLabel,
      author: "دبیرخانه",
      uploadedAt: "2026-05-20T10:00:00+03:30",
      comment: "ثبت اولیه در کتابخانه مستندات",
      isCurrent: false,
      scanStatus: document.name === "DOC-0030" ? "quarantined" : "clean",
      previewHref: buildPreviewHref(document.name, "v1.0", document.fileType),
      downloadHref: `/api/documents/${encodeURIComponent(document.name)}/download?version=v1.0`,
    },
  ];
}

function buildPreviewHref(documentName: string, version: string, fileType: string) {
  if (!["PDF", "PNG", "JPG", "JPEG"].includes(fileType.toUpperCase())) {
    return null;
  }

  return `/api/documents/${encodeURIComponent(documentName)}/preview?version=${encodeURIComponent(version)}`;
}

function buildActivity(document: DocumentsList["documents"][number]): DocumentDetail["document"]["activity"] {
  if (document.name === "DOC-0042") {
    return [
      {
        id: `${document.name}-created`,
        title: "مستند ایجاد شد",
        actor: document.owner,
        at: document.updatedAt,
        description: "فراداده اولیه مستند ثبت شد و نسخه اول فایل هنوز بارگذاری نشده است.",
      },
    ];
  }

  return [
    {
      id: `${document.name}-updated`,
      title: "نسخه به‌روزرسانی شد",
      actor: document.owner,
      at: document.updatedAt,
      description: `نسخه ${document.version} به عنوان نسخه جاری ثبت شد.`,
    },
    {
      id: `${document.name}-classified`,
      title: "فراداده تکمیل شد",
      actor: "مسئول کنترل مستندات",
      at: "2026-05-21T09:20:00+03:30",
      description: `طبقه‌بندی ${document.classification} و پوشه ${document.folder} ثبت شد.`,
    },
  ];
}

function buildShares(document: DocumentsList["documents"][number]): DocumentDetail["document"]["shares"] {
  if (document.name !== "DOC-0008") {
    return [];
  }

  return [
    {
      id: `${document.name}-share-manager`,
      recipient: "manager@example.com",
      sharedBy: "دبیرخانه",
      sharedAt: "2026-06-02T10:30:00+03:30",
      expiresAt: "2031-06-02",
      message: "برای بازبینی مصوبه‌های کمیته خرید.",
    },
  ];
}

function buildComments(document: DocumentsList["documents"][number]): DocumentDetail["document"]["comments"] {
  if (document.name !== "DOC-0008") {
    return [];
  }

  return [
    {
      id: `${document.name}-comment-open`,
      author: "مدیر پروژه",
      createdAt: "2026-06-02T11:10:00+03:30",
      body: "لطفا بند مربوط به پیگیری خرید پمپ‌ها با ارجاع به @secretariat تکمیل شود.",
      mentions: ["secretariat"],
      resolvedAt: null,
      resolvedBy: null,
      resolveReason: null,
    },
    {
      id: `${document.name}-comment-resolved`,
      author: "مسئول کنترل مستندات",
      createdAt: "2026-06-01T15:20:00+03:30",
      body: "شماره جلسه و نسخه پیوست کنترل شد.",
      mentions: [],
      resolvedAt: "2026-06-02T09:00:00+03:30",
      resolvedBy: "دبیرخانه",
      resolveReason: "اطلاعات جلسه در فراداده و نسخه جاری اصلاح شد.",
    },
  ];
}

function buildOcr(document: DocumentsList["documents"][number]): DocumentDetail["document"]["ocr"] {
  if (document.name === "DOC-0008") {
    return {
      status: "ready",
      textExcerpt: "مصوبات کمیته خرید: پیگیری تامین پمپ‌ها، تکمیل پیوست فنی و ارسال نتیجه برای دبیرخانه تا پایان هفته.",
      language: "fa",
      confidence: 0.91,
      updatedAt: "2026-06-02T09:30:00+03:30",
    };
  }

  if (document.name === "DOC-0042") {
    return {
      status: "not_requested",
      textExcerpt: null,
      language: null,
      confidence: null,
      updatedAt: null,
    };
  }

  return {
    status: "manual_required",
    textExcerpt: null,
    language: "fa",
    confidence: null,
    updatedAt: null,
  };
}

function buildDigitalStamps(): DocumentDetail["document"]["digitalStamps"] {
  return [
    {
      id: "archive-inactive",
      label: "مهر انتقال به بایگانی",
      description: "ثبت این مهر workflow انتقال به بایگانی را در ERPNext شروع می‌کند.",
      archiveState: "inactive",
      requiresRetentionDate: true,
    },
    {
      id: "archive-legal-hold",
      label: "مهر توقف حقوقی",
      description: "این مهر حذف یا تغییر چرخه نگهداری را تا رفع توقف حقوقی محدود می‌کند.",
      archiveState: "legal_hold",
      requiresRetentionDate: false,
    },
  ];
}

function buildAppliedDigitalStamp(document: DocumentsList["documents"][number]): DocumentDetail["document"]["appliedDigitalStamp"] {
  if (document.name !== "DOC-0008") {
    return null;
  }

  return {
    id: "archive-inactive",
    label: "مهر انتقال به بایگانی",
    archiveState: "inactive",
    retentionAt: "2031-06-02T00:00:00+03:30",
    appliedBy: "مسئول کنترل مستندات",
    appliedAt: "2026-06-02T12:10:00+03:30",
    reason: "مصوبات جلسه ثبت شد و مستند آماده انتقال در پایان دوره فعال است.",
    reversible: true,
  };
}

function buildWorkflowHistory(document: DocumentsList["documents"][number]): DocumentDetail["document"]["workflowHistory"] {
  if (document.name === "DOC-0042") {
    return [
      {
        id: `${document.name}-workflow-draft`,
        fromStatus: null,
        toStatus: "draft",
        actor: document.owner,
        at: document.updatedAt,
        reason: "ثبت فراداده اولیه مستند.",
      },
    ];
  }

  if (document.name === "DOC-0008") {
    return [
      {
        id: `${document.name}-workflow-review`,
        fromStatus: "draft",
        toStatus: "in_review",
        actor: "مسئول کنترل مستندات",
        at: "2026-05-21T09:25:00+03:30",
        reason: "فراداده تکمیل شد و مستند برای بازبینی کمیته خرید ارسال شد.",
      },
      {
        id: `${document.name}-workflow-draft`,
        fromStatus: null,
        toStatus: "draft",
        actor: "دبیرخانه",
        at: "2026-05-20T10:00:00+03:30",
        reason: "ثبت اولیه مستند در کتابخانه.",
      },
    ];
  }

  if (document.finalStatus === "final") {
    return [
      {
        id: `${document.name}-workflow-final`,
        fromStatus: "in_review",
        toStatus: "final",
        actor: document.owner,
        at: document.updatedAt,
        reason: "نسخه نهایی تایید و برای استفاده عملیاتی منتشر شد.",
      },
    ];
  }

  return [];
}

function buildCoEditing(document: DocumentsList["documents"][number]): DocumentDetail["document"]["coEditing"] {
  if (document.name === "DOC-0012") {
    return {
      status: "unsupported_file",
      provider: null,
      sessionId: null,
      activeEditors: [],
      lockedBy: null,
      lockedAt: null,
      launchHref: null,
      message: "فایل DOCX فعلی برای ویرایش همزمان پشتیبانی نمی‌شود.",
    };
  }

  return {
    status: "versioned_upload",
    provider: null,
    sessionId: null,
    activeEditors: [],
    lockedBy: null,
    lockedAt: null,
    launchHref: null,
    message: null,
  };
}
