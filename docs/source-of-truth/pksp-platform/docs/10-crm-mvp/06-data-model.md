# 06 — CRM Data Model

> **Status**: Zod schema specification  
> **Date**: 2026-06-10  
> **Scope**: Type-safe schemas for Lead, Opportunity, Customer, Contact, Communication, and related shapes

---

## Lead

### Status Union

```ts
export const leadStatusSchema = z.enum([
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
```

### Full Schema

```ts
export const leadSchema = z.object({
  name: z.string(),
  lead_name: z.string().min(1),
  company_name: z.string().optional().or(z.literal("")),
  job_title: z.string().optional().or(z.literal("")),
  gender: z.string().optional().or(z.literal("")),
  source: z.string().optional().or(z.literal("")),
  status: leadStatusSchema,
  territory: z.string().optional().or(z.literal("")),
  industry: z.string().optional().or(z.literal("")),
  market_segment: z.string().optional().or(z.literal("")),
  annual_revenue: z.coerce.number().min(0).optional(),
  no_of_employees: z.string().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  email_id: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  mobile_no: z.string().optional().or(z.literal("")),
  fax: z.string().optional().or(z.literal("")),
  address_title: z.string().optional().or(z.literal("")),
  address_line1: z.string().optional().or(z.literal("")),
  address_line2: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  country: z.string().optional().or(z.literal("")),
  pincode: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  request_type: z.string().optional().or(z.literal("")),
  // System fields
  owner: z.string(),
  creation: z.string().datetime(),
  modified: z.string().datetime(),
  modified_by: z.string(),
  docstatus: z.number().int(),
  idx: z.number().int(),
});

export type Lead = z.infer<typeof leadSchema>;
```

### Create Input Schema

```ts
export const leadCreateInputSchema = z.object({
  lead_name: z.string().min(1, "نام سرنخ الزامی است"),
  company_name: z.string().optional(),
  email_id: z.string().email("ایمیل معتبر نیست").optional().or(z.literal("")),
  phone: z.string().optional(),
  mobile_no: z.string().optional(),
  source: z.string().optional(),
  status: leadStatusSchema.default("Open"),
  territory: z.string().optional(),
  industry: z.string().optional(),
  website: z.string().url("آدرس وب‌سایت معتبر نیست").optional().or(z.literal("")),
  notes: z.string().optional(),
});

export type LeadCreateInput = z.infer<typeof leadCreateInputSchema>;
```

### Update Input Schema

```ts
export const leadUpdateInputSchema = leadCreateInputSchema.partial();

export type LeadUpdateInput = z.infer<typeof leadUpdateInputSchema>;
```

---

## Opportunity

### Status Union

```ts
export const opportunityStatusSchema = z.enum([
  "Open",
  "Quotation",
  "Converted",
  "Lost",
  "Replied",
  "Closed",
]);

export type OpportunityStatus = z.infer<typeof opportunityStatusSchema>;
```

### Opportunity From Union

```ts
export const opportunityFromSchema = z.enum(["Lead", "Customer"]);

export type OpportunityFrom = z.infer<typeof opportunityFromSchema>;
```

### Full Schema

```ts
export const opportunitySchema = z.object({
  name: z.string(),
  opportunity_from: opportunityFromSchema,
  party_name: z.string(),
  customer_name: z.string().optional().or(z.literal("")),
  status: opportunityStatusSchema,
  opportunity_type: z.string().optional().or(z.literal("")),
  source: z.string().optional().or(z.literal("")),
  sales_stage: z.string().optional().or(z.literal("")),
  expected_closing: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  probability: z.coerce.number().min(0).max(100).optional(),
  opportunity_amount: z.coerce.number().min(0).optional(),
  currency: z.string().optional().or(z.literal("")),
  contact_person: z.string().optional().or(z.literal("")),
  contact_email: z.string().optional().or(z.literal("")),
  contact_mobile: z.string().optional().or(z.literal("")),
  with_items: z.boolean().optional(),
  title: z.string().optional().or(z.literal("")),
  // System fields
  owner: z.string(),
  creation: z.string().datetime(),
  modified: z.string().datetime(),
  modified_by: z.string(),
  docstatus: z.number().int(),
  idx: z.number().int(),
});

export type Opportunity = z.infer<typeof opportunitySchema>;
```

### Opportunity Item (Child Table)

```ts
export const opportunityItemSchema = z.object({
  name: z.string(),
  item_code: z.string(),
  item_name: z.string().optional(),
  qty: z.coerce.number().min(0),
  uom: z.string().optional(),
  rate: z.coerce.number().min(0),
  amount: z.coerce.number().min(0),
});

export type OpportunityItem = z.infer<typeof opportunityItemSchema>;
```

### Create Input Schema

```ts
export const opportunityCreateInputSchema = z.object({
  opportunity_from: opportunityFromSchema,
  party_name: z.string().min(1, "نام طرف الزامی است"),
  opportunity_type: z.string().optional(),
  sales_stage: z.string().optional(),
  expected_closing: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "تاریخ باید به فرمت YYYY-MM-DD باشد").optional().or(z.literal("")),
  probability: z.coerce.number().min(0).max(100).optional(),
  opportunity_amount: z.coerce.number().min(0).optional(),
  currency: z.string().optional(),
  source: z.string().optional(),
});

export type OpportunityCreateInput = z.infer<typeof opportunityCreateInputSchema>;
```

---

## Customer

### Customer Type Union

```ts
export const customerTypeSchema = z.enum(["Company", "Individual"]);

export type CustomerType = z.infer<typeof customerTypeSchema>;
```

### Full Schema

```ts
export const customerSchema = z.object({
  name: z.string(),
  customer_name: z.string().min(1),
  customer_type: customerTypeSchema,
  customer_group: z.string().min(1),
  territory: z.string().min(1),
  gender: z.string().optional().or(z.literal("")),
  lead_name: z.string().optional().or(z.literal("")),
  opportunity_name: z.string().optional().or(z.literal("")),
  account_manager: z.string().optional().or(z.literal("")),
  default_currency: z.string().optional().or(z.literal("")),
  default_price_list: z.string().optional().or(z.literal("")),
  language: z.string().optional().or(z.literal("")),
  tax_id: z.string().optional().or(z.literal("")),
  mobile_no: z.string().optional().or(z.literal("")),
  email_id: z.string().email().optional().or(z.literal("")),
  customer_primary_contact: z.string().optional().or(z.literal("")),
  customer_primary_address: z.string().optional().or(z.literal("")),
  loyalty_program: z.string().optional().or(z.literal("")),
  marketing: z.boolean().optional(),
  disabled: z.boolean().optional(),
  // System fields
  owner: z.string(),
  creation: z.string().datetime(),
  modified: z.string().datetime(),
  modified_by: z.string(),
  docstatus: z.number().int(),
  idx: z.number().int(),
});

export type Customer = z.infer<typeof customerSchema>;
```

### Create Input Schema

```ts
export const customerCreateInputSchema = z.object({
  customer_name: z.string().min(1, "نام مشتری الزامی است"),
  customer_type: customerTypeSchema.default("Company"),
  customer_group: z.string().min(1, "گروه مشتری الزامی است"),
  territory: z.string().min(1, "حوزه جغرافیایی الزامی است"),
  account_manager: z.string().optional(),
  default_currency: z.string().optional(),
  tax_id: z.string().optional(),
  mobile_no: z.string().optional(),
  email_id: z.string().email("ایمیل معتبر نیست").optional().or(z.literal("")),
  marketing: z.boolean().optional(),
});

export type CustomerCreateInput = z.infer<typeof customerCreateInputSchema>;
```

---

## Contact

### Full Schema

```ts
export const contactSchema = z.object({
  name: z.string(),
  first_name: z.string().min(1),
  last_name: z.string().optional().or(z.literal("")),
  salutation: z.string().optional().or(z.literal("")),
  designation: z.string().optional().or(z.literal("")),
  gender: z.string().optional().or(z.literal("")),
  company_name: z.string().optional().or(z.literal("")),
  email_id: z.string().email().optional().or(z.literal("")),
  user: z.string().optional().or(z.literal("")),
  status: z.string().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  mobile_no: z.string().optional().or(z.literal("")),
  is_primary_contact: z.boolean().optional(),
  is_billing_contact: z.boolean().optional(),
  // System fields
  owner: z.string(),
  creation: z.string().datetime(),
  modified: z.string().datetime(),
  modified_by: z.string(),
  docstatus: z.number().int(),
  idx: z.number().int(),
});

export type Contact = z.infer<typeof contactSchema>;
```

### Contact Link (Child Table)

```ts
export const contactLinkSchema = z.object({
  name: z.string(),
  link_doctype: z.string(),
  link_name: z.string(),
  link_title: z.string().optional(),
});

export type ContactLink = z.infer<typeof contactLinkSchema>;
```

### Create Input Schema

```ts
export const contactCreateInputSchema = z.object({
  first_name: z.string().min(1, "نام الزامی است"),
  last_name: z.string().optional(),
  salutation: z.string().optional(),
  designation: z.string().optional(),
  email_id: z.string().email("ایمیل معتبر نیست").optional().or(z.literal("")),
  phone: z.string().optional(),
  mobile_no: z.string().optional(),
  company_name: z.string().optional(),
  links: z.array(
    z.object({
      link_doctype: z.string(),
      link_name: z.string(),
    })
  ).optional(),
});

export type ContactCreateInput = z.infer<typeof contactCreateInputSchema>;
```

---

## Communication (Activity)

### Communication Medium Union

```ts
export const communicationMediumSchema = z.enum([
  "Email",
  "Phone",
  "Chat",
  "Meeting",
  "SMS",
  "Event",
  "Visit",
  "Other",
]);

export type CommunicationMedium = z.infer<typeof communicationMediumSchema>;
```

### Communication Type Union

```ts
export const communicationTypeSchema = z.enum([
  "Communication",
  "Comment",
  "Feedback",
  "Automated Message",
]);

export type CommunicationType = z.infer<typeof communicationTypeSchema>;
```

### Full Schema

```ts
export const communicationSchema = z.object({
  name: z.string(),
  subject: z.string().optional().or(z.literal("")),
  communication_type: communicationTypeSchema,
  communication_medium: communicationMediumSchema,
  status: z.string().optional().or(z.literal("")),
  sent_or_received: z.enum(["Sent", "Received"]).optional(),
  sender: z.string().optional().or(z.literal("")),
  recipients: z.string().optional().or(z.literal("")),
  cc: z.string().optional().or(z.literal("")),
  bcc: z.string().optional().or(z.literal("")),
  content: z.string().optional().or(z.literal("")),
  phone_no: z.string().optional().or(z.literal("")),
  user: z.string().optional().or(z.literal("")),
  reference_doctype: z.string().optional().or(z.literal("")),
  reference_name: z.string().optional().or(z.literal("")),
  timeline_doctype: z.string().optional().or(z.literal("")),
  timeline_name: z.string().optional().or(z.literal("")),
  timeline_hide: z.boolean().optional(),
  // System fields
  owner: z.string(),
  creation: z.string().datetime(),
  modified: z.string().datetime(),
  modified_by: z.string(),
  docstatus: z.number().int(),
  idx: z.number().int(),
});

export type Communication = z.infer<typeof communicationSchema>;
```

### Create Input Schema

```ts
export const communicationCreateInputSchema = z.object({
  subject: z.string().min(1, "موضوع الزامی است"),
  communication_medium: communicationMediumSchema,
  communication_type: communicationTypeSchema.default("Communication"),
  content: z.string().optional(),
  reference_doctype: z.string(),
  reference_name: z.string(),
  phone_no: z.string().optional(),
});

export type CommunicationCreateInput = z.infer<typeof communicationCreateInputSchema>;
```

---

## Pipeline & Dashboard Shapes

### Pipeline Stage Metric

```ts
export const pipelineStageMetricSchema = z.object({
  stage: z.string(),
  count: z.number().int().min(0),
  total_amount: z.number().min(0),
  average_probability: z.number().min(0).max(100),
});

export type PipelineStageMetric = z.infer<typeof pipelineStageMetricSchema>;
```

### Pipeline Dashboard

```ts
export const pipelineDashboardSchema = z.object({
  stages: z.array(pipelineStageMetricSchema),
  total_opportunities: z.number().int().min(0),
  total_expected_revenue: z.number().min(0),
  weighted_forecast: z.number().min(0), // sum(amount * probability / 100)
});

export type PipelineDashboard = z.infer<typeof pipelineDashboardSchema>;
```

### Conversion Funnel

```ts
export const conversionFunnelSchema = z.object({
  total_leads: z.number().int().min(0),
  converted_to_opportunity: z.number().int().min(0),
  converted_to_customer: z.number().int().min(0),
  lost: z.number().int().min(0),
});

export type ConversionFunnel = z.infer<typeof conversionFunnelSchema>;
```

---

## List Response Wrappers

### Lead List Response

```ts
export const leadListResponseSchema = z.object({
  data: z.array(leadSchema),
});

export type LeadListResponse = z.infer<typeof leadListResponseSchema>;
```

### Single Document Response

```ts
export function createSingleResponseSchema<T extends z.ZodTypeAny>(schema: T) {
  return z.object({
    data: schema,
  });
}

export const leadResponseSchema = createSingleResponseSchema(leadSchema);
export type LeadResponse = z.infer<typeof leadResponseSchema>;
```

---

## Field Mapping to ERPNext

| Zod Field | ERPNext Field | Type | Required |
|-----------|---------------|------|----------|
| `lead_name` | `lead_name` | Data | Yes |
| `company_name` | `company_name` | Data | No |
| `email_id` | `email_id` | Data | No |
| `phone` | `phone` | Data | No |
| `mobile_no` | `mobile_no` | Data | No |
| `status` | `status` | Select | No |
| `source` | `source` | Link | No |
| `territory` | `territory` | Link | No |
| `industry` | `industry` | Link | No |
| `opportunity_from` | `opportunity_from` | Select | Yes |
| `party_name` | `party_name` | Dynamic Link | Yes |
| `opportunity_amount` | `opportunity_amount` | Currency | No |
| `sales_stage` | `sales_stage` | Link | No |
| `probability` | `probability` | Float | No |
| `expected_closing` | `expected_closing` | Date | No |
| `customer_name` | `customer_name` | Data | Yes |
| `customer_type` | `customer_type` | Select | Yes |
| `customer_group` | `customer_group` | Link | Yes |
| `first_name` | `first_name` | Data | Yes |
| `last_name` | `last_name` | Data | No |
| `communication_medium` | `communication_medium` | Select | Yes |
| `reference_doctype` | `reference_doctype` | Link | No |
| `reference_name` | `reference_name` | Data | No |

---

## Schema Validation Rules

1. **Empty strings from Frappe**: Use `.optional().or(z.literal(""))` for fields that Frappe returns as `""` instead of `null`.
2. **Currency/Float coercion**: Use `z.coerce.number()` because Frappe sometimes returns numeric values as strings.
3. **Date validation**: Use `z.string().regex(/^\d{4}-\d{2}-\d{2}$/)` for date fields sent to Frappe.
4. **Email validation**: Use `z.string().email()` but allow empty string with `.or(z.literal(""))`.
5. **System fields**: Always include `owner`, `creation`, `modified`, `modified_by`, `docstatus`, `idx` in full schemas, but omit from create/update input schemas.
