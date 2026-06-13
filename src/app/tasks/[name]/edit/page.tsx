import { TaskForm } from "@/domains/tasks/components/task-form";
import { getTaskDetail } from "@/domains/tasks/adapters/frappe/get-task-detail";
import { taskSchema } from "@/domains/tasks/model";
import { notFound } from "next/navigation";
import { taskCopy } from "@/domains/tasks/copy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function TaskEditPage({ params }: PageProps) {
  const { name } = await params;
  let task: ReturnType<typeof taskSchema.parse> | null = null;

  try {
    const raw = await getTaskDetail(decodeURIComponent(name));
    task = taskSchema.parse(raw);
  } catch {
    notFound();
  }

  if (!task) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{taskCopy.edit}</h1>
      <TaskForm
        initialData={{
          description: task.description,
          status: task.status,
          priority: task.priority,
          date: task.date ?? "",
          allocated_to: task.allocated_to ?? "",
          reference_type: task.reference_type ?? "",
          reference_name: task.reference_name ?? "",
          name: task.name,
        }}
      />
    </div>
  );
}
