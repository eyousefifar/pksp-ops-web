import { z } from "zod";

export const taskStatusSchema = z.enum(["Open", "Closed", "Cancelled"]);
export const taskPrioritySchema = z.enum(["Low", "Medium", "High"]);

const ns = z.string().nullable().transform((v) => v ?? "").optional();

export const taskSchema = z.object({
  name: z.string(),
  description: z.string().min(1),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  date: z.string().nullable().transform((v) => v ?? "").optional(),
  allocated_to: ns,
  assigned_by: ns,
  assigned_by_full_name: ns,
  reference_type: ns,
  reference_name: ns,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Task = z.infer<typeof taskSchema>;

export const taskListResponseSchema = z.object({
  data: z.array(taskSchema),
});

export const taskResponseSchema = z.object({
  data: taskSchema,
});

export const taskFormSchema = z.object({
  description: z.string().min(1, "شرح وظیفه الزامی است"),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  date: z.string().optional().or(z.literal("")),
  allocated_to: z.string().optional(),
  reference_type: z.string().optional(),
  reference_name: z.string().optional(),
});

export type TaskFormData = z.infer<typeof taskFormSchema>;
export const taskCreateInputSchema = taskFormSchema;
export type TaskCreateInput = z.infer<typeof taskCreateInputSchema>;
