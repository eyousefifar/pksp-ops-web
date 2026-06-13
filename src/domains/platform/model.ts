import { z } from "zod";

export const workDeskStatusSchema = z.enum([
  "draft",
  "submitted",
  "in_review",
  "needs_action",
  "returned",
  "approved",
  "rejected",
  "cancelled",
  "archived",
  "paid",
  "overdue",
]);

export const workDeskConnectionSchema = z.object({
  status: z.enum(["ok", "not_configured", "error"]),
  messageFa: z.string().optional(),
});

export const workDeskMetricSchema = z.object({
  id: z.string(),
  labelFa: z.string(),
  value: z.number().int().nonnegative(),
  tone: z.enum(["neutral", "info", "success", "warning", "danger"]).default("neutral"),
});

export const workDeskModuleSchema = z.object({
  code: z.string(),
  labelFa: z.string(),
  href: z.string(),
  pendingCount: z.number().int().nonnegative(),
  phase: z.string(),
  canRead: z.boolean().default(true),
});

export const workDeskQueueItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  moduleCode: z.string(),
  moduleLabelFa: z.string(),
  owner: z.string(),
  status: workDeskStatusSchema,
  dueAt: z.string().nullable(),
  updatedAt: z.string(),
  href: z.string(),
});

export const workDeskOverviewSchema = z.object({
  source: z.enum(["erpnext", "fixture"]),
  generatedAt: z.string(),
  currentUser: z.object({
    fullNameFa: z.string(),
    email: z.string().email().optional(),
  }),
  connection: workDeskConnectionSchema,
  metrics: z.array(workDeskMetricSchema),
  modules: z.array(workDeskModuleSchema),
  queueItems: z.array(workDeskQueueItemSchema),
});

export type WorkDeskOverview = z.infer<typeof workDeskOverviewSchema>;
export type WorkDeskQueueItem = z.infer<typeof workDeskQueueItemSchema>;
