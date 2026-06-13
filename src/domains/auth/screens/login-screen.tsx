import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { LoginForm } from "@/domains/auth/components/login-form";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getAuthSessionConfig, getFrappeRuntimeConfig } from "@/lib/env/server";
import { fa } from "@/i18n/fa";

type LoginScreenProps = {
  nextPath?: string;
  signedOut?: boolean;
};

export async function LoginScreen({ nextPath = "/", signedOut = false }: LoginScreenProps) {
  const currentUser = await getCurrentUser();
  if (currentUser && !signedOut) {
    redirect(nextPath);
  }

  const frappeConfig = getFrappeRuntimeConfig();
  const authConfig = getAuthSessionConfig();
  const disabledReasonFa =
    frappeConfig.status !== "enabled"
      ? fa.auth.erpNotConfigured
      : authConfig.status !== "enabled"
        ? fa.auth.sessionSecretMissing
        : undefined;

  return (
    <main className="grid min-h-screen place-items-center bg-page p-4 text-text">
      <section className="grid w-full max-w-[28rem] gap-5 rounded-lg border border-border bg-surface p-5">
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-3">
            <div className="text-base font-bold">{fa.app.name}</div>
            <Badge tone={disabledReasonFa ? "warning" : "success"}>ERPNext</Badge>
          </div>
          <div>
            <h1 className="text-2xl font-bold">{fa.auth.loginTitle}</h1>
            <p className="mt-1 text-sm text-text-muted">{fa.auth.loginSubtitle}</p>
          </div>
          {signedOut ? <p className="text-sm text-emerald-700">{fa.auth.signedOut}</p> : null}
        </div>
        <LoginForm nextPath={nextPath} disabledReasonFa={disabledReasonFa} />
      </section>
    </main>
  );
}
