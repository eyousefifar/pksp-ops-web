import { PipelineScreen } from "@/domains/crm/screens/pipeline-screen";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export default function PipelinePage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-text-muted">در حال بارگذاری...</div>}>
      <PipelineScreen />
    </Suspense>
  );
}
