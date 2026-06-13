import Link from "next/link";
import type { Task } from "../model";
import { TaskStatusBadge } from "./task-status-badge";
import { TaskPriorityBadge } from "./task-priority-badge";
import { formatJalaliDateTime } from "@/lib/jalali/format";

interface TaskListItemProps {
  task: Task;
}

export function TaskListItem({ task }: TaskListItemProps) {
  return (
    <Link
      href={`/tasks/${encodeURIComponent(task.name)}`}
      className="block min-w-0 max-w-full rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center">
          <span className="min-w-0 max-w-full break-words text-sm font-medium text-text sm:truncate">
            {task.description.slice(0, 80)}{task.description.length > 80 ? "..." : ""}
          </span>
          <TaskStatusBadge status={task.status} />
        </div>
        <div className="mt-2 flex min-w-0 max-w-full flex-wrap gap-x-3 gap-y-1 text-xs text-text-soft">
          <TaskPriorityBadge priority={task.priority} />
          {task.allocated_to && (
            <span className="min-w-0 max-w-full break-words">محول به: {task.allocated_to}</span>
          )}
          {task.date && <span className="min-w-0 max-w-full break-words">تا {task.date}</span>}
          <span className="min-w-0 max-w-full break-words">{formatJalaliDateTime(task.modified)}</span>
        </div>
      </div>
    </Link>
  );
}
