import Link from "next/link";
import { getProjectTasksList } from "../adapters/frappe/get-project-tasks-list";
import { projectTaskListResponseSchema, type ProjectTask } from "../model";
import { ProjectTaskListItem } from "../components/project-task-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { projectsCopy } from "../copy";
import { Plus } from "lucide-react";

interface ProjectTaskListScreenProps {
  project?: string;
  status?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(projectsCopy.task.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر" },
  { value: "subject_asc", label: "عنوان وظیفه" },
  { value: "exp_end_date_asc", label: "مهلت" },
  { value: "priority_asc", label: "اولویت" },
  { value: "status_asc", label: "وضعیت" },
  { value: "project_asc", label: "پروژه" },
  { value: "progress_desc", label: "درصد پیشرفت" },
];

export async function ProjectTaskListScreen({
  project,
  status,
  page = 1,
  sort,
}: ProjectTaskListScreenProps) {
  let tasks: ProjectTask[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getProjectTasksList({
      project,
      status,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = projectTaskListResponseSchema.parse(raw);
    tasks = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={projectsCopy.task.title}
        entityLabel="وظایف پروژه"
        sourceLabel="Task"
        retryHref="/projects/tasks"
        createHref="/projects/tasks/new"
        createLabel={projectsCopy.task.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{projectsCopy.task.title}</h1>
        <Link href="/projects/tasks/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {projectsCopy.task.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/projects/tasks"
        ariaLabel="فیلترهای وظایف پروژه"
        clearHref="/projects/tasks"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "text",
            name: "project",
            label: projectsCopy.task.fields.project,
            defaultValue: project,
            placeholder: "PROJ-0001",
          },
          {
            type: "select",
            name: "status",
            label: projectsCopy.task.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
        ]}
      />
      <ListSortControl
        action="/projects/tasks"
        ariaLabel="مرتب‌سازی وظایف پروژه"
        value={currentSort}
        options={sortOptions}
        query={{ project, status }}
      />
      {tasks.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{projectsCopy.task.empty.description}</p>
          <Link href="/projects/tasks/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{projectsCopy.task.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {tasks.map((task) => (
            <ProjectTaskListItem key={task.name} task={task} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/projects/tasks"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={tasks.length}
        query={{ project, status, sort: currentSort }}
      />
    </div>
  );
}
