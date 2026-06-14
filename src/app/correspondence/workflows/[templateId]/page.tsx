import { WorkflowTemplateEditorScreen } from "@/domains/correspondence/workflow/screens/workflow-template-editor-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ templateId: string }>;
}

export default async function CorrespondenceWorkflowTemplatePage({ params }: PageProps) {
  const { templateId } = await params;
  return <WorkflowTemplateEditorScreen templateId={decodeURIComponent(templateId)} />;
}
