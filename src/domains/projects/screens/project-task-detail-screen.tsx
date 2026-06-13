import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectTaskDetail } from "../adapters/frappe/get-project-task-detail";
import { projectTaskResponseSchema, type ProjectTask } from "../model";
import { ProjectTaskStatusBadge } from "../components/project-task-status-badge";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { projectsCopy } from "../copy";
import { formatJalaliDate, formatJalaliDateTime } from "@/lib/jalali/format";
import { Edit } from "lucide-react";

interface ProjectTaskDetailScreenProps {
  name: string;
}

export async function ProjectTaskDetailScreen({ name }: ProjectTaskDetailScreenProps) {
  let task: ProjectTask | null = null;

  try {
    const raw = await getProjectTaskDetail(name);
    const parsed = projectTaskResponseSchema.parse(raw);
    task = parsed.data;
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="وظیفه پروژه" />;
  }

  if (!task) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-text">{task.subject}</h1>
            <ProjectTaskStatusBadge status={task.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">{task.name}</p>
        </div>
        <Link href={`/projects/tasks/${encodeURIComponent(task.name)}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit size={14} className="ml-1" />
            {projectsCopy.task.edit}
          </Button>
        </Link>
      </div>

      <div className="rounded-lg border border-border bg-surface p-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-text-soft">{projectsCopy.task.fields.status}</dt>
            <dd className="text-sm font-medium text-text">
              {projectsCopy.task.statuses[task.status] ?? task.status}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{projectsCopy.task.fields.priority}</dt>
            <dd className="text-sm font-medium text-text">
              {projectsCopy.task.priorities[task.priority] ?? task.priority}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-soft">{projectsCopy.task.fields.project}</dt>
            <dd className="text-sm font-medium text-text">{task.project}</dd>
          </div>
          {task.progress !== undefined && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.task.fields.progress}</dt>
              <dd className="text-sm font-medium text-text">{task.progress}%</dd>
            </div>
          )}
          {task.exp_start_date && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.task.fields.exp_start_date}</dt>
              <dd className="text-sm font-medium text-text">{formatJalaliDate(task.exp_start_date)}</dd>
            </div>
          )}
          {task.exp_end_date && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.task.fields.exp_end_date}</dt>
              <dd className="text-sm font-medium text-text">{formatJalaliDate(task.exp_end_date)}</dd>
            </div>
          )}
          {task.act_start_date && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.task.fields.act_start_date}</dt>
              <dd className="text-sm font-medium text-text">{formatJalaliDate(task.act_start_date)}</dd>
            </div>
          )}
          {task.act_end_date && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.task.fields.act_end_date}</dt>
              <dd className="text-sm font-medium text-text">{formatJalaliDate(task.act_end_date)}</dd>
            </div>
          )}
          {task.completed_by && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.task.fields.completed_by}</dt>
              <dd className="text-sm font-medium text-text">{task.completed_by}</dd>
            </div>
          )}
          {task.department && (
            <div>
              <dt className="text-xs text-text-soft">{projectsCopy.task.fields.department}</dt>
              <dd className="text-sm font-medium text-text">{task.department}</dd>
            </div>
          )}
        </dl>
        {task.description && (
          <div className="mt-4 border-t border-border pt-4">
            <dt className="text-xs text-text-soft">{projectsCopy.task.fields.description}</dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm text-text">{task.description}</dd>
          </div>
        )}
      </div>

      <div className="text-xs text-text-soft">
        <p>ایجاد: {task.creation ? formatJalaliDateTime(task.creation) : "—"}</p>
        <p>آخرین تغییر: {task.modified ? formatJalaliDateTime(task.modified) : "—"}</p>
      </div>
    </div>
  );
}
