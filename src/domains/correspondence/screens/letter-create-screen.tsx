import { LetterForm } from "../components/letter-form";
import { correspondenceCopy } from "../copy";
import { listActiveWorkflowTemplates } from "../workflow/repository";

export async function LetterCreateScreen() {
  let workflowTemplates: Array<{ id: string; name: string }> = [];
  let workflowUnavailableMessage: string | undefined;
  try {
    workflowTemplates = (await listActiveWorkflowTemplates("Incoming")).map((template) => ({
      id: template.id,
      name: template.name,
    }));
  } catch (error) {
    workflowUnavailableMessage =
      error instanceof Error ? `workflow آماده نیست: ${error.message}` : "workflow آماده نیست.";
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{correspondenceCopy.create}</h1>
      <LetterForm workflowTemplates={workflowTemplates} workflowUnavailableMessage={workflowUnavailableMessage} />
    </div>
  );
}
