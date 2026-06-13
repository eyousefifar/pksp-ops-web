import "server-only";
import { z } from "zod";

const optionalTrimmedString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional(),
);

const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    FRAPPE_BASE_URL: optionalTrimmedString.pipe(z.string().url().optional()),
    FRAPPE_API_VERSION: z.enum(["v1", "v2"]).default("v1"),
    FRAPPE_API_KEY: optionalTrimmedString,
    FRAPPE_API_SECRET: optionalTrimmedString,
    AUTH_SESSION_SECRET: optionalTrimmedString,
    AUTH_SESSION_COOKIE_NAME: optionalTrimmedString.default("pksp_session"),
  })
  .superRefine((env, context) => {
    const hasKey = Boolean(env.FRAPPE_API_KEY);
    const hasSecret = Boolean(env.FRAPPE_API_SECRET);

    if (hasKey !== hasSecret) {
      context.addIssue({
        code: "custom",
        path: ["FRAPPE_API_KEY"],
        message: "FRAPPE_API_KEY and FRAPPE_API_SECRET must be configured together.",
      });
    }

    if (!env.FRAPPE_BASE_URL && (hasKey || hasSecret)) {
      context.addIssue({
        code: "custom",
        path: ["FRAPPE_BASE_URL"],
        message: "FRAPPE_BASE_URL is required when Frappe token credentials are configured.",
      });
    }

    if (env.NODE_ENV === "production" && env.AUTH_SESSION_SECRET && env.AUTH_SESSION_SECRET.length < 32) {
      context.addIssue({
        code: "custom",
        path: ["AUTH_SESSION_SECRET"],
        message: "AUTH_SESSION_SECRET must be at least 32 characters in production.",
      });
    }
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export type FrappeRuntimeConfig =
  | {
      status: "disabled";
      reason: "missing_base_url";
    }
  | {
      status: "enabled";
      apiVersion: "v1" | "v2";
      baseUrl: string;
      auth:
        | {
            type: "token";
            apiKey: string;
            apiSecret: string;
          }
        | {
            type: "none";
          };
    };

export type AuthSessionConfig =
  | {
      status: "disabled";
      reason: "missing_secret";
      cookieName: string;
    }
  | {
      status: "enabled";
      cookieName: string;
      secret: string;
      secure: boolean;
      maxAgeSeconds: number;
    };

type EnvSource = Record<string, string | undefined>;

export function parseServerEnv(source: EnvSource = process.env): ServerEnv {
  return serverEnvSchema.parse(source);
}

export function getFrappeRuntimeConfig(source: EnvSource = process.env): FrappeRuntimeConfig {
  const env = parseServerEnv(source);

  if (!env.FRAPPE_BASE_URL) {
    return {
      status: "disabled",
      reason: "missing_base_url",
    };
  }

  const baseUrl = env.FRAPPE_BASE_URL.replace(/\/+$/, "");

  if (env.FRAPPE_API_KEY && env.FRAPPE_API_SECRET) {
    return {
      status: "enabled",
      apiVersion: env.FRAPPE_API_VERSION,
      baseUrl,
      auth: {
        type: "token",
        apiKey: env.FRAPPE_API_KEY,
        apiSecret: env.FRAPPE_API_SECRET,
      },
    };
  }

  return {
    status: "enabled",
    apiVersion: env.FRAPPE_API_VERSION,
    baseUrl,
    auth: {
      type: "none",
    },
  };
}

export function getAuthSessionConfig(source: EnvSource = process.env): AuthSessionConfig {
  const env = parseServerEnv(source);
  const cookieName = env.AUTH_SESSION_COOKIE_NAME;

  if (!env.AUTH_SESSION_SECRET) {
    return {
      status: "disabled",
      reason: "missing_secret",
      cookieName,
    };
  }

  return {
    status: "enabled",
    cookieName,
    secret: env.AUTH_SESSION_SECRET,
    secure: env.NODE_ENV === "production",
    maxAgeSeconds: 60 * 60 * 8,
  };
}
