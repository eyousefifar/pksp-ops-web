import { z } from "zod";

const optionalTrimmedString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional(),
);

const workflowDbEnvSchema = z.object({
  WORKFLOW_DB_HOST: optionalTrimmedString,
  WORKFLOW_DB_PORT: z.coerce.number().int().positive().default(3306),
  WORKFLOW_DB_NAME: optionalTrimmedString,
  WORKFLOW_DB_USER: optionalTrimmedString,
  WORKFLOW_DB_PASSWORD: optionalTrimmedString,
});

type EnvSource = Record<string, string | undefined>;

export type WorkflowDbConfig = {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
};

export type WorkflowDbConfigResult =
  | { status: "disabled"; missing: Array<keyof z.infer<typeof workflowDbEnvSchema>> }
  | { status: "enabled"; config: WorkflowDbConfig };

export function getWorkflowDbConfig(source: EnvSource = process.env): WorkflowDbConfigResult {
  const env = workflowDbEnvSchema.parse(source);
  const missing: Array<keyof typeof env> = [];

  for (const key of ["WORKFLOW_DB_HOST", "WORKFLOW_DB_NAME", "WORKFLOW_DB_USER", "WORKFLOW_DB_PASSWORD"] as const) {
    if (!env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    return { status: "disabled", missing };
  }

  return {
    status: "enabled",
    config: {
      host: env.WORKFLOW_DB_HOST!,
      port: env.WORKFLOW_DB_PORT,
      database: env.WORKFLOW_DB_NAME!,
      user: env.WORKFLOW_DB_USER!,
      password: env.WORKFLOW_DB_PASSWORD!,
    },
  };
}

export function requireWorkflowDbConfig(source: EnvSource = process.env): WorkflowDbConfig {
  const result = getWorkflowDbConfig(source);
  if (result.status === "disabled") {
    throw new Error(`Workflow DB is not configured. Missing: ${result.missing.join(", ")}`);
  }

  return result.config;
}
