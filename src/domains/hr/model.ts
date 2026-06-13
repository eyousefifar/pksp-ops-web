import { z } from "zod";

export const leaveStatusSchema = z.enum(["Draft", "Open", "Approved", "Rejected", "Cancelled"]);
export const leaveTypeSchema = z.enum(["Casual Leave", "Sick Leave", "Annual Leave", "Unpaid Leave", "Other"]);

const ns = z.string().nullable().transform((v) => v ?? "").optional();
const nb = z.union([z.boolean(), z.number().int(), z.string()])
  .nullable()
  .transform((v) => {
    if (v === null || v === undefined) return undefined;
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    return v === "1" || v === "true";
  })
  .optional();

export const leaveApplicationSchema = z.object({
  name: z.string(),
  employee: z.string().min(1),
  employee_name: ns,
  leave_type: leaveTypeSchema,
  from_date: z.string(),
  to_date: z.string(),
  half_day: nb,
  total_leave_days: z.number().optional(),
  reason: ns,
  status: leaveStatusSchema,
  leave_approver: ns,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type LeaveApplication = z.infer<typeof leaveApplicationSchema>;

export const leaveListResponseSchema = z.object({
  data: z.array(leaveApplicationSchema),
});

export const leaveFormSchema = z.object({
  employee: z.string().min(1, "نام کارمند الزامی است"),
  employee_name: z.string().optional(),
  leave_type: leaveTypeSchema,
  from_date: z.string().min(1, "تاریخ شروع الزامی است"),
  to_date: z.string().min(1, "تاریخ پایان الزامی است"),
  half_day: z.boolean().optional(),
  total_leave_days: z.number().optional(),
  reason: z.string().optional(),
  status: leaveStatusSchema,
  leave_approver: z.string().optional(),
});

export type LeaveFormData = z.infer<typeof leaveFormSchema>;
export const leaveCreateInputSchema = leaveFormSchema;
export type LeaveCreateInput = z.infer<typeof leaveCreateInputSchema>;
