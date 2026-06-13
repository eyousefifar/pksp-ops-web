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
      className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text">
            {task.description.slice(0, 80)}{task.description.length > 80 ? "..." : ""}
          </span>
          <TaskStatusBadge status={task.status} />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-text-soft">
          <TaskPriorityBadge priority={task.priority} />
          {task.allocated_to && <span>محول به: {task.allocated_to}</span>}
          {task.date && <span>تا {task.date}</span>}
          <span>{formatJalaliDateTime(task.modified)}</span>
        </div>
      </div>
    </Link>
  );
}
