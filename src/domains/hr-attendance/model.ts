import { z } from "zod";

export const attendanceStatusSchema = z.enum([
  "Present",
  "Absent",
  "On Leave",
  "Half Day",
  "Work From Home",
]);

const ns = z.string().nullable().transform((v) => v ?? "").optional();

export const attendanceSchema = z.object({
  name: z.string(),
  employee: z.string().min(1),
  employee_name: ns,
  attendance_date: z.string(),
  status: attendanceStatusSchema,
  shift: ns,
  in_time: ns,
  out_time: ns,
  working_hours: z.number().optional(),
  leave_type: ns,
  remarks: ns,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Attendance = z.infer<typeof attendanceSchema>;

export const attendanceListResponseSchema = z.object({
  data: z.array(attendanceSchema),
});

export const attendanceResponseSchema = z.object({
  data: attendanceSchema,
});

export const attendanceFormSchema = z.object({
  employee: z.string().min(1, "نام کارمند الزامی است"),
  attendance_date: z.string().min(1, "تاریخ الزامی است"),
  status: attendanceStatusSchema,
  shift: z.string().optional(),
  in_time: z.string().optional(),
  out_time: z.string().optional(),
  working_hours: z.number().optional(),
  leave_type: z.string().optional(),
  remarks: z.string().optional(),
});

export type AttendanceFormData = z.infer<typeof attendanceFormSchema>;
export const attendanceCreateInputSchema = attendanceFormSchema;
export type AttendanceCreateInput = z.infer<typeof attendanceCreateInputSchema>;
export const attendanceUpdateInputSchema = attendanceFormSchema.partial();
export type AttendanceUpdateInput = z.infer<typeof attendanceUpdateInputSchema>;
