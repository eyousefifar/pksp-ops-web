import "server-only";
import { parseWorkDeskOverview } from "@/domains/platform/adapters/frappe/parse-work-desk";
import type { WorkDeskOverview } from "@/domains/platform/model";
import { workDeskOverviewSchema, type WorkDeskQueueItem } from "@/domains/platform/model";
import { createFrappeClient } from "@/lib/frappe/client";
import { isFrappeRequestError } from "@/lib/frappe/errors";
import type { FrappeRuntimeConfig } from "@/lib/env/server";
import type { FrappeListParams } from "@/lib/frappe/types";

type FetchWorkDeskOverviewOptions = {
  config?: FrappeRuntimeConfig;
  fetcher?: typeof fetch;
  now?: Date;
  sessionId?: string;
};

const workDeskMethod = "pksp_erp.api.reports.work_desk";

export async function fetchWorkDeskOverview(options: FetchWorkDeskOverviewOptions = {}): Promise<WorkDeskOverview> {
  const client = createFrappeClient({
    config: options.config,
    fetcher: options.fetcher,
    sessionId: options.sessionId,
  });

  try {
    const response = await client.callMethod<unknown>(workDeskMethod);
    return parseWorkDeskOverview(response);
  } catch (error) {
    if (!isMissingWorkDeskMethodError(error)) {
      throw error;
    }

    // The custom report is the target contract, but local ERPNext images can
    // lag that method. Standard resources keep the desk live without fixtures.
    return fetchStandardResourceWorkDesk(client, options.now);
  }
}

type FrappeClient = ReturnType<typeof createFrappeClient>;

type LetterRow = {
  name: string;
  title?: string | null;
  subject?: string | null;
  status?: string | null;
  priority?: string | null;
  owner?: string | null;
  modified?: string | null;
};

type DocumentRow = {
  name: string;
  title?: string | null;
  final_status?: string | null;
  archive_state?: string | null;
  current_owner?: string | null;
  owner?: string | null;
  modified?: string | null;
  updated_at?: string | null;
};

type TodoRow = {
  name: string;
  description?: string | null;
  status?: string | null;
  priority?: string | null;
  date?: string | null;
  allocated_to?: string | null;
  owner?: string | null;
  modified?: string | null;
};

type EventRow = {
  name: string;
  subject?: string | null;
  status?: string | null;
  event_category?: string | null;
  starts_on?: string | null;
  owner?: string | null;
  modified?: string | null;
};

async function fetchStandardResourceWorkDesk(client: FrappeClient, now = new Date()): Promise<WorkDeskOverview> {
  const [letters, documents, todos, events, currentUser] = await Promise.all([
    safeList<LetterRow>(client, "PKSP Correspondence Letter", {
      fields: ["name", "title", "subject", "status", "priority", "owner", "modified"],
      orderBy: "modified desc",
      limitPageLength: 20,
    }),
    safeList<DocumentRow>(client, "PKSP Document", {
      fields: ["name", "title", "final_status", "archive_state", "current_owner", "owner", "modified", "updated_at"],
      orderBy: "modified desc",
      limitPageLength: 20,
    }),
    safeList<TodoRow>(client, "ToDo", {
      fields: ["name", "description", "status", "priority", "date", "allocated_to", "owner", "modified"],
      orderBy: "modified desc",
      limitPageLength: 20,
    }),
    safeList<EventRow>(client, "Event", {
      fields: ["name", "subject", "status", "event_category", "starts_on", "owner", "modified"],
      orderBy: "modified desc",
      limitPageLength: 20,
    }),
    safeCurrentUser(client),
  ]);

  const successfulReads = [letters, documents, todos, events].filter((result) => result.ok);
  if (successfulReads.length === 0) {
    throw letters.error ?? documents.error ?? todos.error ?? events.error ?? new Error("No readable ERPNext work-desk resources.");
  }

  const queueItems = [
    ...letters.data.map(mapLetterQueueItem),
    ...documents.data.map(mapDocumentQueueItem),
    ...todos.data.map(mapTodoQueueItem),
    ...events.data.map(mapEventQueueItem),
  ]
    .filter((item) => item.status !== "approved" && item.status !== "archived" && item.status !== "cancelled")
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, 12);

  return workDeskOverviewSchema.parse({
    source: "erpnext",
    generatedAt: now.toISOString(),
    currentUser,
    connection: {
      status: "ok",
      messageFa: "گزارش اختصاصی نصب نشده است؛ داده‌ها از فهرست‌های استاندارد ERPNext خوانده می‌شوند.",
    },
    metrics: [
      { id: "open-actions", labelFa: "اقدام باز", value: queueItems.length, tone: queueItems.length > 0 ? "warning" : "success" },
      { id: "in-review", labelFa: "در حال بررسی", value: queueItems.filter((item) => item.status === "in_review").length, tone: "info" },
      { id: "overdue", labelFa: "دیرکرد", value: countOverdue(queueItems, now), tone: "danger" },
      { id: "completed-today", labelFa: "تکمیل امروز", value: countCompletedToday([...todos.data, ...events.data], now), tone: "success" },
    ],
    modules: [
      { code: "CORR", labelFa: "مکاتبات", href: "/correspondence", pendingCount: countModule(queueItems, "CORR"), phase: "MVP-1", canRead: letters.ok },
      { code: "DOC", labelFa: "مستندات", href: "/documents", pendingCount: countModule(queueItems, "DOC"), phase: "MVP-1", canRead: documents.ok },
      { code: "TASK", labelFa: "کارها", href: "/tasks", pendingCount: countModule(queueItems, "TASK"), phase: "MVP-1", canRead: todos.ok },
      { code: "MEET", labelFa: "جلسات", href: "/meetings", pendingCount: countModule(queueItems, "MEET"), phase: "MVP-1", canRead: events.ok },
      { code: "REPORT", labelFa: "گزارش‌ها", href: "/reports", pendingCount: 0, phase: "MVP-2", canRead: true },
    ],
    queueItems,
  });
}

async function safeList<T>(client: FrappeClient, doctype: string, params: FrappeListParams) {
  try {
    return { ok: true as const, data: await client.listDocuments<T>(doctype, params) };
  } catch (error) {
    return { ok: false as const, data: [] as T[], error };
  }
}

async function safeCurrentUser(client: FrappeClient) {
  try {
    const email = await client.callMethod<string>("frappe.auth.get_logged_user");
    return {
      fullNameFa: email,
      email: email.includes("@") ? email : undefined,
    };
  } catch {
    return {
      fullNameFa: "کاربر ERPNext",
    };
  }
}

function mapLetterQueueItem(row: LetterRow): WorkDeskQueueItem {
  return {
    id: row.name,
    title: row.title || row.subject || row.name,
    moduleCode: "CORR",
    moduleLabelFa: "مکاتبات",
    owner: row.owner || "ERPNext",
    status: mapLetterStatus(row.status),
    dueAt: null,
    updatedAt: row.modified || new Date(0).toISOString(),
    href: `/correspondence/${encodeURIComponent(row.name)}`,
  };
}

function mapDocumentQueueItem(row: DocumentRow): WorkDeskQueueItem {
  return {
    id: row.name,
    title: row.title || row.name,
    moduleCode: "DOC",
    moduleLabelFa: "مستندات",
    owner: row.current_owner || row.owner || "ERPNext",
    status: mapDocumentStatus(row.final_status, row.archive_state),
    dueAt: null,
    updatedAt: row.updated_at || row.modified || new Date(0).toISOString(),
    href: `/documents/${encodeURIComponent(row.name)}`,
  };
}

function mapTodoQueueItem(row: TodoRow): WorkDeskQueueItem {
  return {
    id: row.name,
    title: row.description || row.name,
    moduleCode: "TASK",
    moduleLabelFa: "کارها",
    owner: row.allocated_to || row.owner || "ERPNext",
    status: mapTodoStatus(row.status),
    dueAt: row.date || null,
    updatedAt: row.modified || new Date(0).toISOString(),
    href: `/tasks/${encodeURIComponent(row.name)}`,
  };
}

function mapEventQueueItem(row: EventRow): WorkDeskQueueItem {
  return {
    id: row.name,
    title: row.subject || row.name,
    moduleCode: "MEET",
    moduleLabelFa: "جلسات",
    owner: row.owner || "ERPNext",
    status: mapEventStatus(row.status),
    dueAt: row.starts_on || null,
    updatedAt: row.modified || row.starts_on || new Date(0).toISOString(),
    href: `/meetings/${encodeURIComponent(row.name)}`,
  };
}

function mapLetterStatus(status?: string | null): WorkDeskQueueItem["status"] {
  switch (status) {
    case "Draft":
      return "draft";
    case "Registered":
      return "submitted";
    case "In Review":
      return "in_review";
    case "Returned":
      return "returned";
    case "Approved":
    case "Sent":
      return "approved";
    case "Archived":
      return "archived";
    case "Rejected":
      return "rejected";
    case "Cancelled":
      return "cancelled";
    default:
      return "needs_action";
  }
}

function mapDocumentStatus(finalStatus?: string | null, archiveState?: string | null): WorkDeskQueueItem["status"] {
  if (archiveState === "inactive" || archiveState === "legal_hold") {
    return "archived";
  }

  switch (finalStatus) {
    case "draft":
      return "draft";
    case "in_review":
      return "in_review";
    case "final":
      return "approved";
    case "obsolete":
      return "archived";
    default:
      return "needs_action";
  }
}

function mapTodoStatus(status?: string | null): WorkDeskQueueItem["status"] {
  switch (status) {
    case "Closed":
      return "approved";
    case "Cancelled":
      return "cancelled";
    default:
      return "needs_action";
  }
}

function mapEventStatus(status?: string | null): WorkDeskQueueItem["status"] {
  switch (status) {
    case "Completed":
    case "Closed":
      return "approved";
    case "Cancelled":
      return "cancelled";
    default:
      return "needs_action";
  }
}

function countModule(queueItems: WorkDeskQueueItem[], moduleCode: string) {
  return queueItems.filter((item) => item.moduleCode === moduleCode).length;
}

function countOverdue(queueItems: WorkDeskQueueItem[], now: Date) {
  return queueItems.filter((item) => item.dueAt && Date.parse(item.dueAt) < now.getTime()).length;
}

function countCompletedToday(rows: Array<TodoRow | EventRow>, now: Date) {
  const today = now.toISOString().slice(0, 10);
  return rows.filter((row) => {
    const status = "status" in row ? row.status : undefined;
    const modified = row.modified ?? "";
    return (status === "Closed" || status === "Completed") && modified.slice(0, 10) === today;
  }).length;
}

function isMissingWorkDeskMethodError(error: unknown) {
  if (!isFrappeRequestError(error) || error.status !== 417) {
    return false;
  }

  const payloadText = JSON.stringify(error.payload ?? {});
  return payloadText.includes("pksp_erp.api.reports") || error.message.includes("pksp_erp.api.reports");
}
