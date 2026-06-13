import { z } from "zod";

const ns = z.string().nullable().transform((v) => v ?? "").optional();

function nn(min = 0) {
  return z.coerce.number().min(min).nullable().transform((v) => (v === null ? undefined : v)).optional();
}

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
// Lead
// ─────────────────────────────────────────────────────────────

export const leadStatusSchema = z.enum([
  // QA-038: keep the local CRM enums in lockstep with live ERPNext DocField options.
  "Lead",
  "Open",
  "Replied",
  "Opportunity",
  "Quotation",
  "Lost Quotation",
  "Interested",
  "Converted",
  "Do Not Contact",
]);

export type LeadStatus = z.infer<typeof leadStatusSchema>;

export const leadNoteSchema = z
  .object({
    note: ns,
    added_by: ns,
    added_on: ns,
  })
  .passthrough();

export type LeadNote = z.infer<typeof leadNoteSchema>;

export const leadSchema = z.object({
  name: z.string(),
  lead_name: z.string().min(1),
  company_name: ns,
  job_title: ns,
  gender: ns,
  utm_source: ns,
  status: leadStatusSchema,
  territory: ns,
  industry: ns,
  market_segment: ns,
  annual_revenue: nn(),
  no_of_employees: ns,
  website: ns,
  email_id: z.union([z.string().email(), z.literal("")]).nullable().transform((v) => v ?? "").optional(),
  phone: ns,
  mobile_no: ns,
  fax: ns,
  city: ns,
  state: ns,
  country: ns,
  notes: z.array(leadNoteSchema).optional().or(z.literal("").transform(() => [])),
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Lead = z.infer<typeof leadSchema>;

// Form schema (all optional for form handling)
export const leadFormSchema = z.object({
  lead_name: z.string().min(1, "نام سرنخ الزامی است"),
  company_name: z.string().optional(),
  email_id: z.string().email("ایمیل معتبر نیست").optional().or(z.literal("")),
  phone: z.string().optional(),
  mobile_no: z.string().optional(),
  utm_source: z.string().optional(),
  status: leadStatusSchema,
  territory: z.string().optional(),
  industry: z.string().optional(),
  website: z.string().url("آدرس وب‌سایت معتبر نیست").optional().or(z.literal("")),
  notes: z.string().optional(),
});

export type LeadFormData = z.infer<typeof leadFormSchema>;

// Server action input (validated + defaults)
export const leadCreateInputSchema = leadFormSchema;
export type LeadCreateInput = z.infer<typeof leadCreateInputSchema>;
export const leadUpdateInputSchema = leadFormSchema.partial();
export type LeadUpdateInput = z.infer<typeof leadUpdateInputSchema>;

// ─────────────────────────────────────────────────────────────
// Opportunity
// ─────────────────────────────────────────────────────────────

export const opportunityStatusSchema = z.enum([
  "Open",
  "Quotation",
  "Converted",
  "Lost",
  "Replied",
  "Closed",
]);

export type OpportunityStatus = z.infer<typeof opportunityStatusSchema>;

export const opportunityFromSchema = z.enum(["Lead", "Customer"]);

export type OpportunityFrom = z.infer<typeof opportunityFromSchema>;

export const opportunitySchema = z.object({
  name: z.string(),
  opportunity_from: opportunityFromSchema,
  party_name: z.string(),
  customer_name: ns,
  status: opportunityStatusSchema,
  opportunity_type: ns,
  utm_source: ns,
  sales_stage: ns,
  expected_closing: ns,
  probability: nn(0).refine((v) => v === undefined || v <= 100, { message: "احتمال باید حداکثر ۱۰۰ باشد" }),
  opportunity_amount: nn(),
  currency: ns,
  contact_person: ns,
  contact_email: ns,
  contact_mobile: ns,
  with_items: nb,
  title: ns,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Opportunity = z.infer<typeof opportunitySchema>;

export const opportunityFormSchema = z.object({
  opportunity_from: opportunityFromSchema,
  party_name: z.string().min(1, "نام طرف الزامی است"),
  opportunity_type: z.string().optional(),
  sales_stage: z.string().optional(),
  status: opportunityStatusSchema,
  expected_closing: z.string().optional().or(z.literal("")),
  probability: z.number().min(0).max(100).optional(),
  opportunity_amount: z.number().min(0).optional(),
  currency: z.string().optional(),
  utm_source: z.string().optional(),
  company: z.string().optional(),
});

export type OpportunityFormData = z.infer<typeof opportunityFormSchema>;
export const opportunityCreateInputSchema = opportunityFormSchema;
export type OpportunityCreateInput = z.infer<typeof opportunityCreateInputSchema>;

// ─────────────────────────────────────────────────────────────
// Customer
// ─────────────────────────────────────────────────────────────

export const customerTypeSchema = z.enum(["Company", "Individual", "Partnership"]);

export type CustomerType = z.infer<typeof customerTypeSchema>;

export const customerSchema = z.object({
  name: z.string(),
  customer_name: z.string().min(1),
  customer_type: customerTypeSchema,
  customer_group: z.string(),
  territory: z.string(),
  gender: ns,
  lead_name: ns,
  opportunity_name: ns,
  account_manager: ns,
  default_currency: ns,
  default_price_list: ns,
  language: ns,
  tax_id: ns,
  mobile_no: ns,
  email_id: z.union([z.string().email(), z.literal("")]).nullable().transform((v) => v ?? "").optional(),
  customer_primary_contact: ns,
  customer_primary_address: ns,
  loyalty_program: ns,
  disabled: nb,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Customer = z.infer<typeof customerSchema>;

export const customerFormSchema = z.object({
  customer_name: z.string().min(1, "نام مشتری الزامی است"),
  customer_type: customerTypeSchema,
  customer_group: z.string().min(1, "گروه مشتری الزامی است"),
  territory: z.string().min(1, "حوزه جغرافیایی الزامی است"),
  account_manager: z.string().optional(),
  default_currency: z.string().optional(),
  tax_id: z.string().optional(),
  mobile_no: z.string().optional(),
  email_id: z.string().email("ایمیل معتبر نیست").optional().or(z.literal("")),
});

export type CustomerFormData = z.infer<typeof customerFormSchema>;
export const customerCreateInputSchema = customerFormSchema;
export type CustomerCreateInput = z.infer<typeof customerCreateInputSchema>;

// ─────────────────────────────────────────────────────────────
// Contact
// ─────────────────────────────────────────────────────────────

export const contactLinkSchema = z.object({
  name: z.string().optional(),
  link_doctype: z.string(),
  link_name: z.string(),
  link_title: z.string().optional(),
});

export type ContactLink = z.infer<typeof contactLinkSchema>;

export const contactEmailSchema = z.object({
  email_id: ns,
  is_primary: nb,
});

export type ContactEmail = z.infer<typeof contactEmailSchema>;

export const contactPhoneSchema = z.object({
  phone: ns,
  is_primary_phone: nb,
  is_primary_mobile_no: nb,
});

export type ContactPhone = z.infer<typeof contactPhoneSchema>;

export const contactSchema = z.object({
  name: z.string(),
  first_name: ns,
  last_name: ns,
  salutation: ns,
  designation: ns,
  gender: ns,
  company_name: ns,
  email_id: z.union([z.string().email(), z.literal("")]).nullable().transform((v) => v ?? "").optional(),
  user: ns,
  status: ns,
  phone: ns,
  mobile_no: ns,
  is_primary_contact: nb,
  is_billing_contact: nb,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  email_ids: z.array(contactEmailSchema).optional(),
  phone_nos: z.array(contactPhoneSchema).optional(),
  links: z.array(contactLinkSchema).optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Contact = z.infer<typeof contactSchema>;

export const contactFormSchema = z.object({
  first_name: z.string().min(1, "نام الزامی است"),
  last_name: z.string().optional(),
  salutation: z.string().optional(),
  designation: z.string().optional(),
  email_id: z.string().email("ایمیل معتبر نیست").optional().or(z.literal("")),
  phone: z.string().optional(),
  mobile_no: z.string().optional(),
  company_name: z.string().optional(),
  links: z
    .array(
      z.object({
        link_doctype: z.string(),
        link_name: z.string(),
      }),
    )
    .optional(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
export const contactCreateInputSchema = contactFormSchema;
export type ContactCreateInput = z.infer<typeof contactCreateInputSchema>;

// ─────────────────────────────────────────────────────────────
// Communication (Activity)
// ─────────────────────────────────────────────────────────────

export const communicationMediumValues = [
  "Email",
  "Chat",
  "Phone",
  "SMS",
  "Event",
  "Meeting",
  "Visit",
  "Other",
] as const;

export const communicationMediumSchema = z.enum(communicationMediumValues);

export type CommunicationMedium = z.infer<typeof communicationMediumSchema>;

export const communicationTypeValues = [
  "Communication",
  "Automated Message",
] as const;

export const communicationTypeSchema = z.enum(communicationTypeValues);

export type CommunicationType = z.infer<typeof communicationTypeSchema>;

export const communicationSchema = z.object({
  name: z.string(),
  subject: ns,
  communication_type: communicationTypeSchema,
  communication_medium: communicationMediumSchema,
  status: ns,
  sent_or_received: z.enum(["Sent", "Received"]).optional(),
  sender: ns,
  recipients: ns,
  content: ns,
  phone_no: ns,
  user: ns,
  reference_doctype: ns,
  reference_name: ns,
  owner: z.string().optional(),
  creation: z.string().optional(),
  modified: z.string(),
  modified_by: z.string().optional(),
  docstatus: z.number().int().optional(),
  idx: z.number().int().optional(),
});

export type Communication = z.infer<typeof communicationSchema>;

export const communicationFormSchema = z.object({
  subject: z.string().min(1, "موضوع الزامی است"),
  communication_medium: communicationMediumSchema,
  communication_type: communicationTypeSchema,
  content: z.string().optional(),
  reference_doctype: z.string(),
  reference_name: z.string(),
  phone_no: z.string().optional(),
});

export type CommunicationFormData = z.infer<typeof communicationFormSchema>;
export const communicationCreateInputSchema = communicationFormSchema;
export type CommunicationCreateInput = z.infer<typeof communicationCreateInputSchema>;

// ─────────────────────────────────────────────────────────────
// Dashboard / Pipeline
// ─────────────────────────────────────────────────────────────

export const pipelineStageMetricSchema = z.object({
  stage: z.string(),
  count: z.number().int().min(0),
  total_amount: z.number().min(0),
  average_probability: z.number().min(0).max(100),
});

export type PipelineStageMetric = z.infer<typeof pipelineStageMetricSchema>;

export const pipelineDashboardSchema = z.object({
  stages: z.array(pipelineStageMetricSchema),
  total_opportunities: z.number().int().min(0),
  total_expected_revenue: z.number().min(0),
  weighted_forecast: z.number().min(0),
});

export type PipelineDashboard = z.infer<typeof pipelineDashboardSchema>;

// ─────────────────────────────────────────────────────────────
// Response wrappers
// ─────────────────────────────────────────────────────────────

export const leadListResponseSchema = z.object({
  data: z.array(leadSchema),
});

export type LeadListResponse = z.infer<typeof leadListResponseSchema>;

export const opportunityListResponseSchema = z.object({
  data: z.array(opportunitySchema),
});

export type OpportunityListResponse = z.infer<typeof opportunityListResponseSchema>;

export const customerListResponseSchema = z.object({
  data: z.array(customerSchema),
});

export type CustomerListResponse = z.infer<typeof customerListResponseSchema>;

export const contactListResponseSchema = z.object({
  data: z.array(contactSchema),
});

export type ContactListResponse = z.infer<typeof contactListResponseSchema>;

export const communicationListResponseSchema = z.object({
  data: z.array(communicationSchema),
});

export type CommunicationListResponse = z.infer<typeof communicationListResponseSchema>;

export function createSingleResponseSchema<T extends z.ZodTypeAny>(schema: T) {
  return z.object({
    data: schema,
  });
}

export const leadResponseSchema = createSingleResponseSchema(leadSchema);
export type LeadResponse = z.infer<typeof leadResponseSchema>;

export const opportunityResponseSchema = createSingleResponseSchema(opportunitySchema);
export type OpportunityResponse = z.infer<typeof opportunityResponseSchema>;

export const customerResponseSchema = createSingleResponseSchema(customerSchema);
export type CustomerResponse = z.infer<typeof customerResponseSchema>;

export const contactResponseSchema = createSingleResponseSchema(contactSchema);
export type ContactResponse = z.infer<typeof contactResponseSchema>;
