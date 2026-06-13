import Link from "next/link";
import { notFound } from "next/navigation";
import { getTaskDetail } from "../adapters/frappe/get-task-detail";
import { taskSchema } from "../model";
import { TaskStatusBadge } from "../components/task-status-badge";
import { TaskPriorityBadge } from "../components/task-priority-badge";
import { Button } from "@/components/ui/button";
import { DetailLoadErrorState } from "@/components/ui/detail-load-error-state";
import { formatJalaliDateTime } from "@/lib/jalali/format";
import { Edit, Calendar, User, ArrowLeft } from "lucide-react";

interface TaskDetailScreenProps {
  name: string;
}

export async function TaskDetailScreen({ name }: TaskDetailScreenProps) {
  let task: ReturnType<typeof taskSchema.parse> | null = null;

  try {
    const raw = await getTaskDetail(name);
    task = taskSchema.parse(raw);
  } catch (error) {
    return <DetailLoadErrorState error={error} entityLabel="وظیفه" />;
  }

  if (!task) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">{task.description.slice(0, 100)}{task.description.length > 100 ? "..." : ""}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <TaskStatusBadge status={task.status} />
            <TaskPriorityBadge priority={task.priority} />
          </div>
        </div>
        <Link href={`/tasks/${encodeURIComponent(name)}/edit`}>
          <Button variant="secondary" size="sm">
            <Edit size={14} className="ml-1" />
            ویرایش
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
        {task.allocated_to && (
          <div className="flex items-center gap-2 text-sm">
            <User size={16} className="text-text-muted" />
            <span>محول به: {task.allocated_to}</span>
          </div>
        )}
        {task.assigned_by_full_name && (
          <div className="flex items-center gap-2 text-sm">
            <User size={16} className="text-text-muted" />
            <span>محول کننده: {task.assigned_by_full_name}</span>
          </div>
        )}
        {task.date && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar size={16} className="text-text-muted" />
            <span>تاریخ سررسید: {task.date}</span>
          </div>
        )}
        {task.reference_type && task.reference_name && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-text-muted">مرجع:</span>
            <span>{task.reference_type} — {task.reference_name}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-text-soft">
          <span>آخرین بروزرسانی:</span>
          <span>{formatJalaliDateTime(task.modified)}</span>
        </div>
      </div>

      <Link href="/tasks" className="inline-flex items-center gap-1 text-sm text-text-muted hover:text-text">
        <ArrowLeft size={16} />
        بازگشت به لیست وظایف
      </Link>
    </div>
  );
}
