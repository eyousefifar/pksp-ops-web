import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import type { WorkflowAssignment, WorkflowCoarseStatus } from "@/domains/correspondence/workflow/model";

type SyncOptions = {
  sessionId: string;
  letterName: string;
  status: WorkflowCoarseStatus;
  assignment: Pick<WorkflowAssignment, "assignedToUser" | "assignedToRole" | "dueAt"> | null;
  actionLabel: string;
};

export type WorkflowSyncStatus = "ok" | "workflow_only" | "erpnext_failed" | "todo_failed";

export async function syncLetterWorkflowToFrappe({
  sessionId,
  letterName,
  status,
  assignment,
  actionLabel,
}: SyncOptions): Promise<WorkflowSyncStatus> {
  const client = createFrappeClient({ sessionId, requireSession: true });

  try {
    await client.request(`/api/resource/PKSP%20Correspondence%20Letter/${encodeURIComponent(letterName)}`, {
      method: "PUT",
      body: { status },
    });
  } catch {
    return "erpnext_failed";
  }

  try {
    await closeOpenTodos(client, letterName);
    if (assignment?.assignedToUser) {
      await client.request("/api/resource/ToDo", {
        method: "POST",
        body: {
          status: "Open",
          priority: "Medium",
          allocated_to: assignment.assignedToUser,
          date: assignment.dueAt?.slice(0, 10),
          reference_type: "PKSP Correspondence Letter",
          reference_name: letterName,
          description: `اقدام مکاتبه: ${actionLabel}`,
        },
      });
    }
  } catch {
    return "todo_failed";
  }

  return "ok";
}

async function closeOpenTodos(client: ReturnType<typeof createFrappeClient>, letterName: string) {
  const response = await client.request<{ data: Array<{ name: string }> }>(
    `/api/resource/ToDo?${new URLSearchParams({
      fields: JSON.stringify(["name"]),
      filters: JSON.stringify([
        ["reference_type", "=", "PKSP Correspondence Letter"],
        ["reference_name", "=", letterName],
        ["status", "=", "Open"],
      ]),
      limit_page_length: "20",
    }).toString()}`,
    { method: "GET" },
  );

  for (const todo of response.data ?? []) {
    await client.request(`/api/resource/ToDo/${encodeURIComponent(todo.name)}`, {
      method: "PUT",
      body: { status: "Closed" },
    });
  }
}
