import { TaskForm } from "../components/task-form";
import { taskCopy } from "../copy";
import { getLinkFieldOptionsMap } from "@/lib/frappe/link-options";

export async function TaskCreateScreen() {
  const linkOptions = await getLinkFieldOptionsMap({
    users: { doctype: "User", labelField: "full_name" },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{taskCopy.create}</h1>
      <TaskForm linkOptions={linkOptions} />
    </div>
  );
}
