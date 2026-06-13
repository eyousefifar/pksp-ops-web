import { z } from "zod";

const ns = z.string().nullable().transform((v) => v ?? "").optional();
const nb = z
  .union([z.boolean(), z.number().int(), z.string()])
  .nullable()
  .transform((v) => {
    if (v === null || v === undefined) return undefined;
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    return v === "1" || v === "true";
  })
  .optional();

// ─────────────────────────────────────────────────────────────
// Project
// ─────────────────────────────────────────────────────────────

export const projectStatusSchema = z.enum(["Open", "Completed", "Cancelled"]);
export const projectPriorityValues = ["Medium", "Low", "High"] as const;
export const projectPrioritySchema = z.enum(projectPriorityValues);
export type ProjectPriority = z.infer<typeof projectPrioritySchema>;

export function normalizeProjectPriority(value: string | null | undefined): ProjectPriority {
  const parsed = projectPrioritySchema.safeParse(value);
  return parsed.success ? parsed.data : "Medium";
}

export const projectSchema = z.object({
  name: z.string(),
  project_name: z.string().min(1),
  status: projectStatusSchema,
  project_type: ns,
  expected_start_date: ns,
  expected_end_date: ns,
  actual_start_date: ns,
  actual_end_date: ns,
  percent_complete: z.number().min(0).max(100).optional(),
  estimated_costing: z.number().optional(),
  total_costing_amount: z.number().optional(),
  total_sales_amount: z.number().optional(),
  total_billable_amount: z.number().optional(),
  total_billed_amount: z.number().optional(),
  company: z.string(),
  department: ns,
  customer: ns,
  priority: ns,
  notes: ns,
  is_active: nb,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Project = z.infer<typeof projectSchema>;

export const projectFormSchema = z.object({
  project_name: z.string().min(1, "نام پروژه الزامی است"),
  status: projectStatusSchema,
  project_type: z.string().optional(),
  expected_start_date: z.string().optional().or(z.literal("")),
  expected_end_date: z.string().optional().or(z.literal("")),
  estimated_costing: z.number().min(0).optional(),
  company: z.string().min(1, "شرکت الزامی است"),
  department: z.string().optional(),
  customer: z.string().optional(),
  priority: projectPrioritySchema,
  notes: z.string().optional(),
});

export type ProjectFormData = z.infer<typeof projectFormSchema>;
export const projectCreateInputSchema = projectFormSchema;
export type ProjectCreateInput = z.infer<typeof projectCreateInputSchema>;
export const projectUpdateInputSchema = projectFormSchema.partial();
export type ProjectUpdateInput = z.infer<typeof projectUpdateInputSchema>;

// ─────────────────────────────────────────────────────────────
// Task
// ─────────────────────────────────────────────────────────────

export const taskStatusSchema = z.enum([
  "Open",
  "Working",
  "Pending Review",
  "Overdue",
  "Template",
  "Completed",
  "Cancelled",
]);

export const taskPrioritySchema = z.enum(["Low", "Medium", "High", "Urgent"]);

export const projectTaskSchema = z.object({
  name: z.string(),
  subject: z.string().min(1),
  project: z.string(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  exp_start_date: ns,
  exp_end_date: ns,
  act_start_date: ns,
  act_end_date: ns,
  progress: z.number().min(0).max(100).optional(),
  description: ns,
  completed_by: ns,
  company: z.string().optional(),
  department: ns,
  parent_task: ns,
  type: ns,
  color: ns,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type ProjectTask = z.infer<typeof projectTaskSchema>;

export const projectTaskFormSchema = z.object({
  subject: z.string().min(1, "عنوان وظیفه الزامی است"),
  project: z.string().min(1, "پروژه الزامی است"),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  exp_start_date: z.string().optional().or(z.literal("")),
  exp_end_date: z.string().optional().or(z.literal("")),
  description: z.string().optional(),
  completed_by: z.string().optional(),
  company: z.string().optional(),
  department: z.string().optional(),
  parent_task: z.string().optional(),
  type: z.string().optional(),
});

export type ProjectTaskFormData = z.infer<typeof projectTaskFormSchema>;
export const projectTaskCreateInputSchema = projectTaskFormSchema;
export type ProjectTaskCreateInput = z.infer<typeof projectTaskCreateInputSchema>;
export const projectTaskUpdateInputSchema = projectTaskFormSchema.partial();
export type ProjectTaskUpdateInput = z.infer<typeof projectTaskUpdateInputSchema>;

// ─────────────────────────────────────────────────────────────
// Timesheet
// ─────────────────────────────────────────────────────────────

export const timesheetStatusSchema = z.enum([
  "Draft",
  "Submitted",
  "Partially Billed",
  "Billed",
  "Payslip",
  "Completed",
  "Cancelled",
]);

export const timesheetSchema = z.object({
  name: z.string(),
  employee: z.string(),
  employee_name: ns,
  status: timesheetStatusSchema,
  total_hours: z.number().optional(),
  total_billable_hours: z.number().optional(),
  total_billed_hours: z.number().optional(),
  total_billable_amount: z.number().optional(),
  total_billed_amount: z.number().optional(),
  start_date: ns,
  parent_project: ns,
  company: z.string().optional(),
  customer: ns,
  currency: ns,
  time_logs: z
    .array(
      z.object({
        activity_type: z.string(),
        from_time: z.string(),
        to_time: z.string(),
        hours: z.number(),
        project: ns,
        description: ns,
        is_billable: nb,
        billing_hours: z.number().optional(),
        billing_amount: z.number().optional(),
        costing_rate: z.number().optional(),
        costing_amount: z.number().optional(),
      })
    )
    .optional(),
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Timesheet = z.infer<typeof timesheetSchema>;

export const timesheetTimeLogFormSchema = z.object({
  activity_type: z.string().min(1, "نوع فعالیت الزامی است"),
  from_time: z.string().min(1, "زمان شروع الزامی است"),
  to_time: z.string().min(1, "زمان پایان الزامی است"),
  hours: z.number().min(0.01, "ساعت باید بیشتر از صفر باشد"),
  project: z.string().optional(),
  description: z.string().optional(),
  is_billable: z.boolean().optional(),
});

export const timesheetFormSchema = z.object({
  employee: z.string().min(1, "کارمند الزامی است"),
  status: timesheetStatusSchema,
  start_date: z.string().optional().or(z.literal("")),
  parent_project: z.string().optional(),
  company: z.string().optional(),
  customer: z.string().optional(),
  currency: z.string().optional(),
  time_logs: z.array(timesheetTimeLogFormSchema).min(1, "حداقل یک رکورد زمانی الزامی است"),
});

export type TimesheetFormData = z.infer<typeof timesheetFormSchema>;
export const timesheetCreateInputSchema = timesheetFormSchema;
export type TimesheetCreateInput = z.infer<typeof timesheetCreateInputSchema>;

// ─────────────────────────────────────────────────────────────
// Response wrappers
// ─────────────────────────────────────────────────────────────

export const projectListResponseSchema = z.object({
  data: z.array(projectSchema),
});

export const projectResponseSchema = z.object({
  data: projectSchema,
});

export const projectTaskListResponseSchema = z.object({
  data: z.array(projectTaskSchema),
});

export const projectTaskResponseSchema = z.object({
  data: projectTaskSchema,
});

export const timesheetListResponseSchema = z.object({
  data: z.array(timesheetSchema),
});

export const timesheetResponseSchema = z.object({
  data: timesheetSchema,
});
