# 03 — Next.js Implementation Guide for CRM

> **Status**: Step-by-step code patterns  
> **Date**: 2026-06-10  
> **Scope**: How to build each CRM screen following existing pksp-ops-web patterns

---

## Golden Rule

> Copy the `documents/` domain pattern exactly. Adapt field names and Persian labels. Do not invent new patterns.

The Documents domain is the proven template:
- `src/domains/documents/model.ts` → ~3000 lines of Zod schemas
- `src/domains/documents/adapters/frappe/` → 40+ adapter files
- `src/domains/documents/screens/` → List, detail, create screens
- `src/domains/documents/components/` → 20+ components
- `src/domains/documents/usecases/` → Server actions

CRM should have the same density and structure, scoped to Lead/Opportunity/Customer/Contact/Communication.

---

## Step 1: Scaffold the Domain

```bash
mkdir -p src/domains/crm/{adapters/frappe,components,screens,usecases}
touch src/domains/crm/{model.ts,copy.ts,index.ts}
```

---

## Step 2: Write `model.ts` (Zod Schemas)

See [06-data-model.md](06-data-model.md) for complete schemas. Here's the pattern:

```ts
// src/domains/crm/model.ts
import { z } from "zod";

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

export const leadSchema = z.object({
  name: z.string(),
  lead_name: z.string().min(1, "نام الزامی است"),
  company_name: z.string().optional(),
  email_id: z.string().email("ایمیل معتبر نیست").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  mobile_no: z.string().optional().or(z.literal("")),
  status: leadStatusSchema,
  source: z.string().optional(),
  territory: z.string().optional(),
  industry: z.string().optional(),
  modified: z.string().datetime(),
  owner: z.string(),
  creation: z.string().datetime(),
  docstatus: z.number().int(),
});

export type Lead = z.infer<typeof leadSchema>;
export type LeadStatus = z.infer<typeof leadStatusSchema>;

// Repeat for Opportunity, Customer, Contact, Communication...
// See 06-data-model.md for complete definitions
```

**Rules**:
- Use `.optional().or(z.literal(""))` for empty string fields from Frappe.
- Use `.email()` for email validation.
- Use `.datetime()` for server timestamps.
- Keep `name` as required — every fetched record has one.
- Use `z.coerce.number()` for currency/amount fields if Frappe returns strings.

---

## Step 3: Write `copy.ts` (Persian Labels)

```ts
// src/domains/crm/copy.ts
export const crmCopy = {
  module: "مدیریت ارتباط با مشتری",
  lead: {
    singular: "سرنخ",
    plural: "سرنخ‌ها",
    create: "ثبت سرنخ جدید",
    edit: "ویرایش سرنخ",
    fields: {
      lead_name: "نام سرنخ",
      company_name: "نام سازمان",
      email_id: "ایمیل",
      phone: "تلفن",
      mobile_no: "موبایل",
      status: "وضعیت",
      source: "منبع",
      territory: "حوزه جغرافیایی",
      industry: "صنعت",
    },
    statuses: {
      Open: "جدید",
      Replied: "پاسخ داده شده",
      Opportunity: "تبدیل به فرصت",
      Quotation: "پیش‌فاکتور ارسال شد",
      "Lost Quotation": "پیش‌فاکتور رد شد",
      Interested: "علاقه‌مند",
      Converted: "تبدیل به مشتری",
      "Do Not Contact": "عدم تماس",
    },
  },
  opportunity: {
    singular: "فرصت",
    plural: "فرصت‌ها",
    create: "ثبت فرصت جدید",
    fields: {
      customer_name: "نام مشتری",
      opportunity_amount: "مبلغ پیش‌بینی",
      sales_stage: "مرحله فروش",
      probability: "احتمال موفقیت",
      expected_closing: "تاریخ پیش‌بینی بسته شدن",
    },
  },
  customer: {
    singular: "مشتری",
    plural: "مشتریان",
    create: "ثبت مشتری جدید",
  },
  contact: {
    singular: «تماس»,
    plural: «تماس‌ها»,
    create: «ثبت تماس جدید»,
  },
  activity: {
    singular: «فعالیت»,
    plural: «فعالیت‌ها»,
    log: «ثبت فعالیت»,
  },
  actions: {
    convert_to_opportunity: "تبدیل به فرصت",
    convert_to_customer: "تبدیل به مشتری",
    mark_lost: "علامت‌گذاری به عنوان از دست رفته",
    add_note: "افزودن یادداشت",
    log_call: "ثبت تماس تلفنی",
    schedule_meeting: "برنامه‌ریزی جلسه",
  },
} as const;
```

**Rules**:
- Inherit shared actions (submit, approve, cancel, archive) from `src/i18n/fa.ts`.
- Keep CRM-specific copy in `copy.ts` only.
- Never hard-code Persian strings in adapter or screen files.

---

## Step 4: Write Adapters (frappe fetch/parse)

### Pattern

Every adapter has two files:
1. `fetch-*.ts` — makes the Frappe API call, returns raw JSON
2. `parse-*.ts` — validates with Zod, returns typed domain object

### Example: Lead List

```ts
// src/domains/crm/adapters/frappe/fetch-lead-list.ts
import { createFrappeClient } from "@/lib/frappe/client";

export interface FetchLeadListOptions {
  status?: string;
  source?: string;
  territory?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export async function fetchLeadList(options: FetchLeadListOptions = {}) {
  const client = await createFrappeClient();

  const filters: [string, string, string][] = [];
  if (options.status) filters.push(["status", "=", options.status]);
  if (options.source) filters.push(["source", "=", options.source]);
  if (options.territory) filters.push(["territory", "=", options.territory]);
  if (options.search) {
    filters.push(["lead_name", "like", `%${options.search}%`]);
  }

  return client.get("/api/resource/Lead", {
    fields: JSON.stringify([
      "name", "lead_name", "company_name", "status",
      "email_id", "phone", "mobile_no", "source",
      "territory", "industry", "modified", "owner",
    ]),
    filters: JSON.stringify(filters),
    order_by: "modified desc",
    limit_page_length: String(options.limit ?? 20),
    limit_start: String(options.offset ?? 0),
  });
}
```

```ts
// src/domains/crm/adapters/frappe/parse-lead-list.ts
import { z } from "zod";
import { leadSchema, type Lead } from "../../model";

const leadListResponseSchema = z.object({
  data: z.array(leadSchema),
});

export function parseLeadList(raw: unknown): { leads: Lead[] } {
  const parsed = leadListResponseSchema.parse(raw);
  return { leads: parsed.data };
}
```

### Example: Lead Detail

```ts
// src/domains/crm/adapters/frappe/fetch-lead.ts
import { createFrappeClient } from "@/lib/frappe/client";

export async function fetchLead(name: string) {
  const client = await createFrappeClient();
  return client.get(`/api/resource/Lead/${encodeURIComponent(name)}`, {
    expand_links: "True",
  });
}
```

```ts
// src/domains/crm/adapters/frappe/parse-lead.ts
import { z } from "zod";
import { leadSchema, type Lead } from "../../model";

const leadResponseSchema = z.object({
  data: leadSchema,
});

export function parseLead(raw: unknown): Lead {
  const parsed = leadResponseSchema.parse(raw);
  return parsed.data;
}
```

### Example: Create Lead

```ts
// src/domains/crm/adapters/frappe/create-lead.ts
import { createFrappeClient } from "@/lib/frappe/client";
import { type LeadCreateInput, leadCreateInputSchema } from "../../model";

export async function createLead(input: LeadCreateInput) {
  const validated = leadCreateInputSchema.parse(input);
  const client = await createFrappeClient();
  return client.post("/api/resource/Lead", validated);
}
```

**Rules**:
- Always `encodeURIComponent()` path segments.
- Always `JSON.stringify()` arrays for query params.
- Always validate input with Zod before sending to Frappe.
- Always validate response with Zod before returning to screens.
- Catch errors and normalize through `normalizeCrmError()`.

---

## Step 5: Write Usecases (Server Actions)

```ts
// src/domains/crm/usecases/create-lead-action.ts
"use server";

import { revalidatePath } from "next/cache";
import { createLead } from "../adapters/frappe/create-lead";
import { parseLead } from "../adapters/frappe/parse-lead";
import { leadCreateInputSchema, type LeadCreateInput } from "../model";
import { normalizeCrmError } from "../adapters/frappe/crm-errors";

export async function createLeadAction(input: LeadCreateInput) {
  try {
    const raw = await createLead(input);
    const lead = parseLead(raw);
    revalidatePath("/crm/leads");
    return { success: true as const, data: lead };
  } catch (error) {
    const normalized = normalizeCrmError(error);
    return { success: false as const, error: normalized.message };
  }
}
```

```ts
// src/domains/crm/usecases/update-lead-action.ts
"use server";

import { revalidatePath } from "next/cache";
import { updateLead } from "../adapters/frappe/update-lead";
import { parseLead } from "../adapters/frappe/parse-lead";
import { normalizeCrmError } from "../adapters/frappe/crm-errors";

export async function updateLeadAction(name: string, updates: Partial<LeadCreateInput>) {
  try {
    const raw = await updateLead(name, updates);
    const lead = parseLead(raw);
    revalidatePath(`/crm/leads/${name}`);
    revalidatePath("/crm/leads");
    return { success: true as const, data: lead };
  } catch (error) {
    const normalized = normalizeCrmError(error);
    return { success: false as const, error: normalized.message };
  }
}
```

**Rules**:
- Every server action returns `{ success: true, data: T } | { success: false, error: string }`.
- Call `revalidatePath()` on success to refresh server components.
- Never throw raw errors — always normalize to Persian messages.

---

## Step 6: Write Screens

### List Screen Pattern

```tsx
// src/domains/crm/screens/lead-list-screen.tsx
import { Suspense } from "react";
import { fetchLeadList } from "../adapters/frappe/fetch-lead-list";
import { parseLeadList } from "../adapters/frappe/parse-lead-list";
import { LeadList } from "../components/lead-list";
import { EmptyState, LoadingState, ErrorState } from "@/components/ui/state";
import { crmCopy } from "../copy";

interface LeadListScreenProps {
  status?: string;
  source?: string;
  search?: string;
}

export async function LeadListScreen({ status, source, search }: LeadListScreenProps) {
  try {
    const raw = await fetchLeadList({ status, source, search });
    const { leads } = parseLeadList(raw);

    if (leads.length === 0) {
      return <EmptyState message="سرنخی یافت نشد." actionLabel={crmCopy.lead.create} actionHref="/crm/leads/new" />;
    }

    return <LeadList leads={leads} />;
  } catch (error) {
    return <ErrorState message="بارگذاری سرنخ‌ها با خطا مواجه شد." />;
  }
}
```

### Detail Screen Pattern

```tsx
// src/domains/crm/screens/lead-detail-screen.tsx
import { notFound } from "next/navigation";
import { fetchLead } from "../adapters/frappe/fetch-lead";
import { parseLead } from "../adapters/frappe/parse-lead";
import { fetchCommunicationList } from "../adapters/frappe/fetch-communication-list";
import { parseCommunicationList } from "../adapters/frappe/parse-communication-list";
import { LeadDetailHeader } from "../components/lead-detail-header";
import { ActivityTimeline } from "../components/activity-timeline";
import { LeadActionPanel } from "../components/lead-action-panel";

interface LeadDetailScreenProps {
  name: string;
}

export async function LeadDetailScreen({ name }: LeadDetailScreenProps) {
  try {
    const [leadRaw, commsRaw] = await Promise.all([
      fetchLead(name),
      fetchCommunicationList({ referenceDoctype: "Lead", referenceName: name }),
    ]);

    const lead = parseLead(leadRaw);
    const { communications } = parseCommunicationList(commsRaw);

    return (
      <div className="space-y-6">
        <LeadDetailHeader lead={lead} />
        <LeadActionPanel lead={lead} />
        <ActivityTimeline communications={communications} />
      </div>
    );
  } catch (error) {
    notFound();
  }
}
```

### Create Screen Pattern

```tsx
// src/domains/crm/screens/lead-create-screen.tsx
import { LeadForm } from "../components/lead-form";

export function LeadCreateScreen() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold mb-6">{crmCopy.lead.create}</h1>
      <LeadForm />
    </div>
  );
}
```

**Rules**:
- Screens are Server Components by default.
- Screens orchestrate loading, empty, error, and permission states.
- Screens do not contain business logic — they call adapters and pass data to components.
- Use `notFound()` for 404 cases.

---

## Step 7: Write Components

### Form Component (Client Component)

```tsx
// src/domains/crm/components/lead-form.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leadCreateInputSchema, type LeadCreateInput } from "../model";
import { createLeadAction } from "../usecases/create-lead-action";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { crmCopy } from "../copy";

export function LeadForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LeadCreateInput>({
    resolver: zodResolver(leadCreateInputSchema),
    defaultValues: {
      status: "Open",
    },
  });

  async function onSubmit(data: LeadCreateInput) {
    setServerError(null);
    const result = await createLeadAction(data);
    if (result.success) {
      router.push(`/crm/leads/${result.data.name}`);
    } else {
      setServerError(result.error);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label>{crmCopy.lead.fields.lead_name}</label>
        <Input {...form.register("lead_name")} />
        {form.formState.errors.lead_name && (
          <span className="text-red-500 text-sm">{form.formState.errors.lead_name.message}</span>
        )}
      </div>
      {/* More fields... */}
      {serverError && <div className="text-red-500">{serverError}</div>}
      <Button type="submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "در حال ثبت..." : "ثبت"}
      </Button>
    </form>
  );
}
```

### Status Badge

```tsx
// src/domains/crm/components/lead-status-badge.tsx
import { Badge } from "@/components/ui/badge";
import { type LeadStatus } from "../model";
import { crmCopy } from "../copy";
import { cn } from "@/lib/utils";

const statusStyles: Record<LeadStatus, string> = {
  Open: "bg-blue-100 text-blue-800",
  Replied: "bg-yellow-100 text-yellow-800",
  Opportunity: "bg-purple-100 text-purple-800",
  Quotation: "bg-indigo-100 text-indigo-800",
  "Lost Quotation": "bg-red-100 text-red-800",
  Interested: "bg-orange-100 text-orange-800",
  Converted: "bg-green-100 text-green-800",
  "Do Not Contact": "bg-gray-100 text-gray-800",
};

interface LeadStatusBadgeProps {
  status: LeadStatus;
}

export function LeadStatusBadge({ status }: LeadStatusBadgeProps) {
  return (
    <Badge className={cn("text-xs", statusStyles[status])}>
      {crmCopy.lead.statuses[status]}
    </Badge>
  );
}
```

### Activity Timeline

```tsx
// src/domains/crm/components/activity-timeline.tsx
import { Timeline } from "@/components/ui/timeline";
import { type Communication } from "../model";
import { formatJalaliDateTime } from "@/lib/jalali/format";

interface ActivityTimelineProps {
  communications: Communication[];
}

export function ActivityTimeline({ communications }: ActivityTimelineProps) {
  return (
    <Timeline>
      {communications.map((comm) => (
        <Timeline.Item key={comm.name}>
          <Timeline.Dot />
          <Timeline.Content>
            <p className="font-medium">{comm.subject}</p>
            <p className="text-sm text-gray-500">
              {formatJalaliDateTime(comm.creation)} — {comm.communication_medium}
            </p>
            <div className="mt-2 text-sm" dangerouslySetInnerHTML={{ __html: comm.content }} />
          </Timeline.Content>
        </Timeline.Item>
      ))}
    </Timeline>
  );
}
```

**Rules**:
- Extract client components only when interactivity is needed (forms, dialogs, tabs, filters).
- Keep components small and typed.
- Pass serializable props across server/client boundary.
- Use existing UI primitives from `src/components/ui/`.

---

## Step 8: Write Page Routes

```tsx
// src/app/crm/leads/page.tsx
import { LeadListScreen } from "@/domains/crm/screens/lead-list-screen";
import { Suspense } from "react";
import { LoadingState } from "@/components/ui/state";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; source?: string; search?: string }>;
}

export default async function LeadsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <Suspense fallback={<LoadingState />}>
      <LeadListScreen
        status={params.status}
        source={params.source}
        search={params.search}
      />
    </Suspense>
  );
}
```

```tsx
// src/app/crm/leads/[name]/page.tsx
import { LeadDetailScreen } from "@/domains/crm/screens/lead-detail-screen";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function LeadDetailPage({ params }: PageProps) {
  const { name } = await params;
  return <LeadDetailScreen name={decodeURIComponent(name)} />;
}
```

```tsx
// src/app/crm/leads/new/page.tsx
import { LeadCreateScreen } from "@/domains/crm/screens/lead-create-screen";

export default function LeadCreatePage() {
  return <LeadCreateScreen />;
}
```

**Rules**:
- Every list/detail page is `force-dynamic`.
- Route files stay thin — they only pass params to screens.
- Use `decodeURIComponent()` for path params.

---

## Step 9: Add Navigation

Add CRM to the app shell sidebar in `src/components/app-shell/app-shell.tsx`:

```tsx
const navItems = [
  // existing items...
  {
    label: "مدیریت ارتباط با مشتری",
    href: "/crm/leads",
    icon: UsersIcon, // from lucide-react
    children: [
      { label: "سرنخ‌ها", href: "/crm/leads" },
      { label: "فرصت‌ها", href: "/crm/opportunities" },
      { label: "مشتریان", href: "/crm/customers" },
      { label: "تماس‌ها", href: "/crm/contacts" },
      { label: "پایپ‌لاین", href: "/crm/pipeline" },
    ],
  },
];
```

---

## Step 10: Add Permissions to Platform Module

Add CRM permission to `src/domains/platform/permissions.ts`:

```ts
export const MODULE_PERMISSIONS = {
  // existing...
  CRM: "CRM",
} as const;
```

Update `src/domains/platform/route-access.ts` to include CRM routes.

---

## Implementation Order (Per Phase)

| Phase | What to Implement |
|-------|-------------------|
| 0 | `model.ts`, `copy.ts`, first adapter pair (`fetch-lead.ts` + `parse-lead.ts`), `crm-errors.ts` |
| 1 | Lead list screen + page, Lead detail screen + page, Lead create form + page, `create-lead-action.ts` |
| 2 | Opportunity list, detail, create; Pipeline screen; `create-opportunity-action.ts` |
| 3 | Customer list, detail, create; Contact list, detail, create |
| 4 | Activity timeline on all detail pages; `create-communication-action.ts` |
| 5 | Pipeline dashboard with metrics; conversion reports |
| 6 | e2e tests, permission tests, mobile/RTL checks, pilot hardening |
