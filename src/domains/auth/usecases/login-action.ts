"use server";

import { redirect } from "next/navigation";
import { loginFormSchema, type LoginActionState } from "@/domains/auth/model";
import { getAuthSessionConfig, getFrappeRuntimeConfig } from "@/lib/env/server";
import { loginWithFrappe } from "@/lib/auth/frappe-auth";
import { writeAuthSession } from "@/lib/auth/session-cookie";
import { toSafeFrappeError } from "@/lib/frappe/errors";
import { fa } from "@/i18n/fa";

export async function loginAction(_state: LoginActionState, formData: FormData): Promise<LoginActionState> {
  const input = loginFormSchema.safeParse({
    usr: formData.get("usr"),
    pwd: formData.get("pwd"),
    next: formData.get("next") || "/",
  });

  if (!input.success) {
    return {
      status: "error",
      messageFa: input.error.issues[0]?.message ?? fa.auth.invalidCredentials,
    };
  }

  const authConfig = getAuthSessionConfig();
  if (authConfig.status !== "enabled") {
    return {
      status: "error",
      messageFa: fa.auth.sessionSecretMissing,
    };
  }

  const frappeConfig = getFrappeRuntimeConfig();
  if (frappeConfig.status !== "enabled") {
    return {
      status: "error",
      messageFa: fa.auth.erpNotConfigured,
    };
  }

  try {
    const login = await loginWithFrappe({ usr: input.data.usr, pwd: input.data.pwd }, { config: frappeConfig });
    await writeAuthSession({
      sid: login.sid,
      user: login.user,
      fullName: login.fullName,
      issuedAt: new Date().toISOString(),
    });
  } catch (error) {
    return {
      status: "error",
      messageFa: toSafeFrappeError(error).messageFa || fa.auth.invalidCredentials,
    };
  }

  redirect(safeNextPath(input.data.next));
}

function safeNextPath(value: string) {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}
