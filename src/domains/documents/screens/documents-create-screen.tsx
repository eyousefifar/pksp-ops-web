import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { StateBlock } from "@/components/ui/state";
import { DocumentCreateForm } from "@/domains/documents/components/document-create-form";
import { documentsCopy } from "@/domains/documents/copy";
import { resolveModuleRouteState } from "@/domains/platform/route-access";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getFrappeRuntimeConfig } from "@/lib/env/server";

export async function DocumentsCreateScreen() {
  const currentUser = await getCurrentUser();
  const frappeConfig = getFrappeRuntimeConfig();
  const routeState = resolveModuleRouteState({
    code: "DOC",
    currentUser,
    frappeConfig,
  });

  if (routeState.status === "login_required") {
    redirect(`/login?next=${encodeURIComponent("/documents/new")}`);
  }

  if (routeState.status === "forbidden") {
    return (
      <AppShell activeHref="/documents" currentUser={currentUser} moduleAccess={routeState.moduleAccess}>
        <div className="mx-auto grid w-full max-w-[960px] gap-6">
          <StateBlock
            title={documentsCopy.create.forbiddenTitle}
            description={documentsCopy.create.forbiddenDescription}
          />
        </div>
      </AppShell>
    );
  }

  const createEnabled = frappeConfig.status === "enabled" && Boolean(currentUser);

  return (
    <AppShell activeHref="/documents" currentUser={currentUser} moduleAccess={routeState.moduleAccess}>
      <div className="mx-auto grid w-full max-w-[960px] gap-6">
        <Link href="/documents" className="text-sm font-medium text-text-muted hover:text-text">
          {documentsCopy.detail.backToList}
        </Link>
        <section className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-text">{documentsCopy.create.title}</h1>
            <p className="mt-1 text-sm text-text-muted">{documentsCopy.create.subtitle}</p>
          </div>
          <Badge tone={createEnabled ? "success" : "warning"}>{createEnabled ? documentsCopy.source.erpnext : documentsCopy.source.fixture}</Badge>
        </section>
        <section className="rounded-lg border border-border bg-surface p-4">
          <DocumentCreateForm
            enabled={createEnabled}
            disabledReasonFa={createEnabled ? undefined : documentsCopy.create.disabled}
          />
        </section>
      </div>
    </AppShell>
  );
}
