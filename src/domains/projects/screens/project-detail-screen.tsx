import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectDetail } from "../adapters/frappe/get-project-detail";
import { getProjectTasksList } from "../adapters/frappe/get-project-tasks-list";
import { getTimesheetsList } from "../adapters/frappe/get-timesheets-list";
import {
  projectResponseSchema,
  projectTaskListResponseSchema,
  timesheetListResponseSchema,
  type Project,
  type ProjectTask,
  type Timesheet,
} from "../model";
import { ProjectStatusBadge } from "../components/project-status-badge";
import { ProjectTaskListItem } from "../components/project-task-list-item";
import { TimesheetListItem } from "../components/timesheet-list-item";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState, RelatedSectionErrorState } from "@/components/ui/detail-load-error-state";
import { projectsCopy } from "../copy";
import { formatJalaliDate, formatJalaliDateTime } from "@/lib/jalali/format";
import { Edit, Plus } from "lucide-react";

interface ProjectDetailScreenProps {
  name: string;
}

export async function ProjectDetailScreen({ name }: ProjectDetailScreenProps) {
  let project: Project | null = null;
  let tasks: ProjectTask[] = [];
  let timesheets: Timesheet[] = [];
  let tasksError = false;
  let timesheetsError = false;

  try {
    const raw = await getProjectDetail(name);
    const parsed = projectResponseSchema.parse(raw);
    project = parsed.data;
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="پروژه" />;
  }

  if (!project) notFound();

  try {
    const tasksRaw = await getProjectTasksList({ project: name });
    const tasksParsed = projectTaskListResponseSchema.parse(tasksRaw);
    tasks = tasksParsed.data;
  } catch {
    tasksError = true;
  }

  try {
    const tsRaw = await getTimesheetsList({ parent_project: name });
    const tsParsed = timesheetListResponseSchema.parse(tsRaw);
    timesheets = tsParsed.data;
  } catch {
    timesheetsError = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-text">{project.project_name}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">{project.name}</p>
        </div>
        <Link href={`/projects/${encodeURIComponent(project.name)}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit size={14} className="ml-1" />
            {projectsCopy.project.edit}
          </Button>
        </Link>
      </div>

      <div className="rounded-lg border border-border bg-surface p-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-text-soft">{projectsCopy.project.fields.status}</dt>
            <dd className="text-sm font-medium text-text">
              {projectsCopy.project.statuses[project.status] ?? project.status}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{projectsCopy.project.fields.company}</dt>
            <dd className="text-sm font-medium text-text">{project.company}</dd>
          </div>
          {project.project_type && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.project.fields.project_type}</dt>
              <dd className="text-sm font-medium text-text">{project.project_type}</dd>
            </div>
          )}
          {project.customer && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.project.fields.customer}</dt>
              <dd className="text-sm font-medium text-text">{project.customer}</dd>
            </div>
          )}
          {project.priority && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.project.fields.priority}</dt>
              <dd className="text-sm font-medium text-text">
                {projectsCopy.project.priorities[project.priority] ?? project.priority}
              </dd>
            </div>
          )}
          {project.expected_start_date && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.project.fields.expected_start_date}</dt>
              <dd className="text-sm font-medium text-text">
                {formatJalaliDate(project.expected_start_date)}
              </dd>
            </div>
          )}
          {project.expected_end_date && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.project.fields.expected_end_date}</dt>
              <dd className="text-sm font-medium text-text">
                {formatJalaliDate(project.expected_end_date)}
              </dd>
            </div>
          )}
          {project.percent_complete !== undefined && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.project.fields.percent_complete}</dt>
              <dd className="text-sm font-medium text-text">{project.percent_complete}%</dd>
            </div>
          )}
          {project.estimated_costing !== undefined && project.estimated_costing > 0 && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.project.fields.estimated_costing}</dt>
              <dd className="text-sm font-medium text-text">
                {new Intl.NumberFormat("fa-IR").format(project.estimated_costing)}
              </dd>
            </div>
          )}
        </dl>
        {project.notes && (
          <div className="mt-4 border-t border-border pt-4">
            <dt className="text-xs text-text-soft">{projectsCopy.project.fields.notes}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-text">{project.notes}</dd>
          </div>
        )}
      </div>

      {/* Tasks Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">
            {projectsCopy.project.tabs.tasks} ({tasks.length})
          </h2>
          <Link href={`/projects/tasks/new?project=${encodeURIComponent(project.name)}`}>
            <Button variant="primary" size="sm">
              <Plus size={14} className="ml-1" />
              {projectsCopy.task.create}
            </Button>
          </Link>
        </div>
        {tasksError ? (
          <RelatedSectionErrorState title="وظایف پروژه بارگذاری نشد." />
        ) : tasks.length === 0 ? (
          <p className="text-sm text-text-muted">هنوز وظیفه‌ای ثبت نشده است.</p>
        ) : (
          <div className="grid gap-3">
            {tasks.map((task) => (
              <ProjectTaskListItem key={task.name} task={task} />
            ))}
          </div>
        )}
      </section>

      {/* Timesheets Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">
            {projectsCopy.project.tabs.timesheets} ({timesheets.length})
          </h2>
          <Link href={`/projects/timesheets/new?project=${encodeURIComponent(project.name)}`}>
            <Button variant="primary" size="sm">
              <Plus size={14} className="ml-1" />
              {projectsCopy.timesheet.create}
            </Button>
          </Link>
        </div>
        {timesheetsError ? (
          <RelatedSectionErrorState title="برگه‌های زمان بارگذاری نشد." />
        ) : timesheets.length === 0 ? (
          <p className="text-sm text-text-muted">هنوز برگه زمان ثبت نشده است.</p>
        ) : (
          <div className="grid gap-3">
            {timesheets.map((ts) => (
              <TimesheetListItem key={ts.name} timesheet={ts} />
            ))}
          </div>
        )}
      </section>

      <div className="text-xs text-text-soft">
        <p>ایجاد: {project.creation ? formatJalaliDateTime(project.creation) : "—"}</p>
        <p>آخرین تغییر: {project.modified ? formatJalaliDateTime(project.modified) : "—"}</p>
      </div>
    </div>
  );
}
