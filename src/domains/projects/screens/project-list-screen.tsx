import Link from "next/link";
import { getProjectsList } from "../adapters/frappe/get-projects-list";
import { projectListResponseSchema, type Project } from "../model";
import { ProjectListItem } from "../components/project-list-item";
import { Button } from "@/components/ui/button";
import { ListFilterForm } from "@/components/ui/list-filter-form";
import { ListLoadErrorState } from "@/components/ui/list-load-error-state";
import { ListPagination } from "@/components/ui/list-pagination";
import { ListSortControl } from "@/components/ui/list-sort-control";
import { normalizeListSort } from "@/lib/list-sorting";
import { DEFAULT_LIST_PAGE_SIZE, getPageOffset } from "@/lib/pagination";
import { projectsCopy } from "../copy";
import { Plus } from "lucide-react";

interface ProjectListScreenProps {
  status?: string;
  customer?: string;
  page?: number;
  sort?: string;
}

const statusOptions = [
  { value: "", label: "همه" },
  ...Object.entries(projectsCopy.project.statuses).map(([value, label]) => ({ value, label })),
];

const sortOptions = [
  { value: "modified_desc", label: "آخرین تغییر" },
  { value: "project_name_asc", label: "نام پروژه" },
  { value: "status_asc", label: "وضعیت" },
  { value: "expected_end_date_asc", label: "پایان مورد انتظار" },
  { value: "percent_complete_desc", label: "درصد پیشرفت" },
  { value: "customer_asc", label: "مشتری" },
];

export async function ProjectListScreen({ status, customer, page = 1, sort }: ProjectListScreenProps) {
  let projects: Project[] = [];
  let loadError: unknown = null;
  const currentSort = normalizeListSort(sort, sortOptions, "modified_desc");

  try {
    const raw = await getProjectsList({
      status,
      customer,
      limit: DEFAULT_LIST_PAGE_SIZE,
      offset: getPageOffset(page),
      sort: currentSort,
    });
    const parsed = projectListResponseSchema.parse(raw);
    projects = parsed.data;
  } catch (error) {
    loadError = error;
  }

  if (loadError) {
    return (
      <ListLoadErrorState
        error={loadError}
        title={projectsCopy.project.title}
        entityLabel="پروژه‌ها"
        sourceLabel="Project"
        retryHref="/projects"
        createHref="/projects/new"
        createLabel={projectsCopy.project.create}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">{projectsCopy.project.title}</h1>
        <Link href="/projects/new">
          <Button variant="primary" size="sm">
            <Plus size={16} className="ml-1" />
            {projectsCopy.project.create}
          </Button>
        </Link>
      </div>
      <ListFilterForm
        action="/projects"
        ariaLabel="فیلترهای پروژه‌ها"
        clearHref="/projects"
        hiddenFields={{ sort: currentSort }}
        fields={[
          {
            type: "select",
            name: "status",
            label: projectsCopy.project.fields.status,
            defaultValue: status,
            options: statusOptions,
          },
          {
            type: "text",
            name: "customer",
            label: projectsCopy.project.fields.customer,
            defaultValue: customer,
          },
        ]}
      />
      <ListSortControl
        action="/projects"
        ariaLabel="مرتب‌سازی پروژه‌ها"
        value={currentSort}
        options={sortOptions}
        query={{ status, customer }}
      />
      {projects.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-text-muted">{projectsCopy.project.empty.description}</p>
          <Link href="/projects/new" className="mt-4 inline-block">
            <Button variant="primary" size="sm">{projectsCopy.project.empty.actionLabel}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">
          {projects.map((project) => (
            <ProjectListItem key={project.name} project={project} />
          ))}
        </div>
      )}
      <ListPagination
        basePath="/projects"
        page={page}
        pageSize={DEFAULT_LIST_PAGE_SIZE}
        itemCount={projects.length}
        query={{ status, customer, sort: currentSort }}
      />
    </div>
  );
}
