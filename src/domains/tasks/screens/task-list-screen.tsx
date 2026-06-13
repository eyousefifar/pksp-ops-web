import Link from "next/link";
import { getTasksList } from "../adapters/frappe/get-tasks-list";
import { taskListResponseSchema, type Task } from "../model";
import { TaskListItem } from "../components/task-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { taskCopy } from "../copy";
import { Plus } from "lucide-react";

interface TaskListScreenProps {
  status?: string;
  allocatedTo?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(taskCopy.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر (جدیدترین)" },
  { value: "modified_asc", label: "آخرین تغییر (قدیمی‌ترین)" },
  { value: "date_asc", label: "مهلت (نزدیک‌تر)" },
  { value: "date_desc", label: "مهلت (دورتر)" },
  { value: "status_asc", label: "وضعیت" },
  { value: "priority_asc", label: "اولویت" },
  { value: "allocated_to_asc", label: "محول به" },
];

export async function TaskListScreen({ status, allocatedTo, page = 1, sort }: TaskListScreenProps) {
  let tasks: Task[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getTasksList({
      status,
      allocated_to: allocatedTo,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = taskListResponseSchema.parse(raw);
    tasks = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={taskCopy.title}
        entityLabel="وظایف"
        sourceLabel="ToDo"
        retryHref="/tasks"
        createHref="/tasks/new"
        createLabel={taskCopy.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{taskCopy.title}</h1>
        <Link href="/tasks/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {taskCopy.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/tasks"
        ariaLabel="فیلترهای کارها"
        clearHref="/tasks"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "select",
            name: "status",
            label: taskCopy.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "text",
            name: "allocated_to",
            label: taskCopy.fields.allocated_to,
            defaultValue: allocatedTo,
            placeholder: "user@example.com",
          },
        ]}
      />
      <ListSortControl
        action="/tasks"
        ariaLabel="مرتب‌سازی کارها"
        value={currentSort}
        options={sortOptions}
        query={{ status, allocated_to: allocatedTo }}
      />
      {tasks.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{taskCopy.empty.description}</p>
          <Link href="/tasks/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{taskCopy.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {tasks.map((task) => (
            <TaskListItem key={task.name} task={task} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/tasks"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={tasks.length}
        query={{ status, allocated_to: allocatedTo, sort: currentSort }}
      />
    </div>
  );
}
