import Link from "next/link";
import type { ProjectTask } from "../model";
import { ProjectTaskStatusBadge } from "./project-task-status-badge";
import { projectsCopy } from "../copy";
import { formatJalaliDate } from "@/lib/jalali/format";

interface ProjectTaskListItemProps {
  task: ProjectTask;
}

export function ProjectTaskListItem({ task }: ProjectTaskListItemProps) {
  return (
    <Link
      href={`/projects/tasks/${encodeURIComponent(task.name)}`}
      className="block rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-text">{task.subject}</span>
            <ProjectTaskStatusBadge status={task.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">{task.name}</p>
        </div>
        <div className="text-left">
          {task.priority && (
            <p className="text-xs text-text-soft">
              {projectsCopy.task.priorities[task.priority] ?? task.priority}
            </p>
          )}
          {task.progress !== undefined && (
            <p className="mt-0.5 text-xs text-text-soft">{task.progress}%</p>
          )}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs text-text-soft">
        {task.project && <span>پروژه: {task.project}</span>}
        {task.exp_end_date && <span>· مهلت: {formatJalaliDate(task.exp_end_date)}</span>}
      </div>
    </Link>
  );
}
