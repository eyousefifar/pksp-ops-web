import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";

const projectTaskSortOrders = {
  modified_desc: "modified desc",
  subject_asc: "subject asc",
  exp_end_date_asc: "exp_end_date asc",
  priority_asc: "priority asc",
  status_asc: "status asc",
  project_asc: "project asc",
  progress_desc: "progress desc",
} as const;

export async function getProjectTasksList(filters?: {
  project?: string;
  status?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const params = new URLSearchParams();
  params.append(
    "fields",
    JSON.stringify([
      "name",
      "subject",
      "project",
      "status",
      "priority",
      "exp_start_date",
      "exp_end_date",
      "act_start_date",
      "act_end_date",
      "progress",
      "description",
      "completed_by",
      "company",
      "department",
      "parent_task",
      "type",
      "color",
      "owner",
      "creation",
      "modified",
    ])
  );
  params.append("order_by", getListOrderBy(filters?.sort, projectTaskSortOrders, "modified_desc"));
  params.append("limit_start", String(filters?.offset ?? 0));
  params.append("limit_page_length", String(filters?.limit ?? 20));

  const filterList: [string, string, string][] = [];
  if (filters?.project) filterList.push(["project", "=", filters.project]);
  if (filters?.status) filterList.push(["status", "=", filters.status]);

  if (filterList.length > 0) {
    params.append("filters", JSON.stringify(filterList));
  }

  return client.request<unknown>(`/api/resource/Task?${params.toString()}`, { method: "GET" });
}
