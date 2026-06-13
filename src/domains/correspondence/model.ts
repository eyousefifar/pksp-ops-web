import { z } from "zod";

export const letterTypeSchema = z.enum(["Incoming", "Outgoing", "Internal"]);
export const letterStatusSchema = z.enum([
  "Draft",
  "Registered",
  "In Review",
  "Returned",
  "Approved",
  "Sent",
  "Archived",
  "Rejected",
  "Cancelled",
]);
export const letterPrioritySchema = z.enum(["Low", "Normal", "High", "Urgent"]);

const ns = z.string().nullable().transform((v) => v ?? "").optional();

export const correspondenceLetterSchema = z.object({
  name: z.string(),
  title: z.string().min(1),
  letter_type: letterTypeSchema,
  subject: ns,
  body: ns,
  sender: ns,
  recipient: ns,
  status: letterStatusSchema,
  priority: letterPrioritySchema,
  project: ns,
  department: ns,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type CorrespondenceLetter = z.infer<typeof correspondenceLetterSchema>;

export const letterListResponseSchema = z.object({
  data: z.array(correspondenceLetterSchema),
});

export const letterFormSchema = z.object({
  title: z.string().min(1, "عنوان نامه الزامی است"),
  letter_type: letterTypeSchema,
  subject: z.string().optional(),
  body: z.string().optional(),
  sender: z.string().optional(),
  recipient: z.string().optional(),
  status: letterStatusSchema,
  priority: letterPrioritySchema,
  project: z.string().optional(),
  department: z.string().optional(),
});

export type LetterFormData = z.infer<typeof letterFormSchema>;
export const letterCreateInputSchema = letterFormSchema;
export type LetterCreateInput = z.infer<typeof letterCreateInputSchema>;
