import { z } from "zod";

export const meetingStatusSchema = z.enum(["Open", "Completed", "Closed", "Cancelled"]);
export const meetingCategorySchema = z.enum(["Event", "Meeting", "Call", "Sent/Received Email", "Other"]);
export const meetingTypeSchema = z.enum(["Private", "Public"]);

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

export const meetingSchema = z.object({
  name: z.string(),
  subject: z.string().min(1),
  event_category: meetingCategorySchema,
  event_type: meetingTypeSchema,
  starts_on: z.string(),
  ends_on: z.string().nullable().transform((v) => v ?? "").optional(),
  status: meetingStatusSchema,
  location: ns,
  description: ns,
  all_day: nb,
  send_reminder: nb,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Meeting = z.infer<typeof meetingSchema>;

export const meetingListResponseSchema = z.object({
  data: z.array(meetingSchema),
});

export const meetingFormSchema = z.object({
  subject: z.string().min(1, "موضوع جلسه الزامی است"),
  event_category: meetingCategorySchema,
  event_type: meetingTypeSchema,
  starts_on: z.string().min(1, "تاریخ و زمان شروع الزامی است"),
  ends_on: z.string().optional().or(z.literal("")),
  status: meetingStatusSchema,
  location: z.string().optional(),
  description: z.string().optional(),
  all_day: z.boolean().optional(),
});

export type MeetingFormData = z.infer<typeof meetingFormSchema>;
export const meetingCreateInputSchema = meetingFormSchema;
export type MeetingCreateInput = z.infer<typeof meetingCreateInputSchema>;
