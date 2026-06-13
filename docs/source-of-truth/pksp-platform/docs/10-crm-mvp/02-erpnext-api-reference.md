# 02 — ERPNext API Reference for CRM

> **Status**: Implementation reference  
> **Date**: 2026-06-10  
> **Scope**: All Frappe REST API calls needed for the Persian CRM MVP

---

## Auth Pattern

The CRM domain uses the existing `src/lib/frappe/client.ts` auth. Two modes:

1. **Session auth** (development / user-facing): Frappe `sid` from sealed cookie.
2. **Token auth** (service accounts / background): `Authorization: token api_key:api_secret`.

All CRM adapters call Frappe from **server components, server actions, or route handlers only**.

## Base URL

```ts
const baseUrl = process.env.FRAPPE_BASE_URL; // http://localhost:8080
```

## Required Headers

```ts
const headers = {
  "Accept": "application/json",
  "Content-Type": "application/json",
};
```

---

## Lead API

### List Leads

```ts
GET /api/resource/Lead
```

**Query parameters**:

```ts
{
  fields: ["name", "lead_name", "company_name", "status", "email_id", "phone", "mobile_no", "source", "territory", "industry", "modified", "owner"],
  filters: [["status", "!=", "Do Not Contact"]], // default filter
  order_by: "modified desc",
  limit_page_length: 20,
  limit_start: 0,
}
```

**Response shape** (validated by Zod):

```json
{
  "data": [
    {
      "name": "LEAD-2026-00001",
      "lead_name": "Ali Rezaei",
      "company_name": "Example Co",
      "status": "Open",
      "email_id": "ali@example.com",
      "phone": "+98-21-12345678",
      "mobile_no": "+98-912-3456789",
      "source": "Website",
      "territory": "Tehran",
      "industry": "Construction",
      "modified": "2026-06-10 08:30:00.123456",
      "owner": "sales@pkspco.com"
    }
  ]
}
```

### Get Lead Detail

```ts
GET /api/resource/Lead/:name?expand_links=True
```

**Response**: Full Lead document with linked fields expanded.

### Create Lead

```ts
POST /api/resource/Lead
```

**Body**:

```json
{
  "lead_name": "Ali Rezaei",
  "company_name": "Example Co",
  "email_id": "ali@example.com",
  "phone": "+98-21-12345678",
  "mobile_no": "+98-912-3456789",
  "source": "Website",
  "status": "Open",
  "territory": "Tehran",
  "industry": "Construction"
}
```

**Response**:

```json
{
  "data": {
    "name": "LEAD-2026-00042",
    "lead_name": "Ali Rezaei",
    "status": "Open",
    ...
  }
}
```

### Update Lead

```ts
PUT /api/resource/Lead/:name
```

**Body** (partial update):

```json
{
  "status": "Replied",
  "phone": "+98-21-99999999"
}
```

### Delete Lead

```ts
DELETE /api/resource/Lead/:name
```

**Response**: `{"message": "ok"}`

---

## Opportunity API

### List Opportunities

```ts
GET /api/resource/Opportunity
```

**Query parameters**:

```ts
{
  fields: ["name", "customer_name", "opportunity_from", "party_name", "opportunity_amount", "currency", "sales_stage", "status", "expected_closing", "probability", "modified", "owner"],
  order_by: "modified desc",
  limit_page_length: 20,
}
```

### Get Opportunity Detail

```ts
GET /api/resource/Opportunity/:name?expand_links=True
```

### Create Opportunity

```ts
POST /api/resource/Opportunity
```

**Body**:

```json
{
  "opportunity_from": "Lead",
  "party_name": "LEAD-2026-00042",
  "opportunity_type": "Sales",
  "sales_stage": "Prospect",
  "expected_closing": "2026-09-15",
  "probability": 30,
  "opportunity_amount": 500000000,
  "currency": "IRR"
}
```

### Update Opportunity

```ts
PUT /api/resource/Opportunity/:name
```

**Body**:

```json
{
  "sales_stage": "Qualification",
  "probability": 50,
  "opportunity_amount": 750000000
}
```

---

## Customer API

### List Customers

```ts
GET /api/resource/Customer
```

**Query parameters**:

```ts
{
  fields: ["name", "customer_name", "customer_type", "customer_group", "territory", "account_manager", "email_id", "mobile_no", "modified"],
  order_by: "modified desc",
  limit_page_length: 20,
}
```

### Get Customer Detail

```ts
GET /api/resource/Customer/:name?expand_links=True
```

### Create Customer

```ts
POST /api/resource/Customer
```

**Body**:

```json
{
  "customer_name": "Example Co",
  "customer_type": "Company",
  "customer_group": "Commercial",
  "territory": "Tehran",
  "account_manager": "sales@pkspco.com"
}
```

---

## Contact API

### List Contacts

```ts
GET /api/resource/Contact
```

**Query parameters**:

```ts
{
  fields: ["name", "first_name", "last_name", "email_id", "phone", "mobile_no", "company_name", "is_primary_contact", "modified"],
  filters: [["links.link_doctype", "=", "Customer"], ["links.link_name", "=", "CUST-2026-00001"]],
  order_by: "modified desc",
}
```

> Note: Filtering contacts by linked document may require a custom report method or fetching all and filtering server-side in Next.js for MVP.

### Get Contact Detail

```ts
GET /api/resource/Contact/:name?expand_links=True
```

### Create Contact

```ts
POST /api/resource/Contact
```

**Body**:

```json
{
  "first_name": "Ali",
  "last_name": "Rezaei",
  "email_id": "ali@example.com",
  "phone": "+98-21-12345678",
  "mobile_no": "+98-912-3456789",
  "company_name": "Example Co",
  "links": [
    {
      "link_doctype": "Customer",
      "link_name": "CUST-2026-00001"
    }
  ]
}
```

---

## Communication (Activity) API

### List Communications for a Record

```ts
GET /api/resource/Communication
```

**Query parameters**:

```ts
{
  fields: ["name", "subject", "communication_medium", "communication_type", "sent_or_received", "creation", "user", "content", "sender"],
  filters: [
    ["reference_doctype", "=", "Lead"],
    ["reference_name", "=", "LEAD-2026-00042"]
  ],
  order_by: "creation desc",
  limit_page_length: 50,
}
```

### Create Communication (Log Activity)

```ts
POST /api/resource/Communication
```

**Body**:

```json
{
  "subject": "Phone call with Ali Rezaei",
  "communication_medium": "Phone",
  "communication_type": "Communication",
  "sent_or_received": "Sent",
  "content": "Discussed project timeline and budget. Follow-up scheduled for next week.",
  "reference_doctype": "Lead",
  "reference_name": "LEAD-2026-00042",
  "phone_no": "+98-912-3456789"
}
```

---

## Dashboard / Aggregation APIs

### Count by Status (Lead)

```ts
GET /api/resource/Lead?fields=["status","count(name) as count"]&group_by=status
```

> Note: ERPNext may not support `group_by` via REST directly. Alternative:

Use a whitelisted method (if added) or fetch all and aggregate in Next.js for small datasets.

For MVP, **aggregate in Next.js** after fetching filtered lists:

```ts
// Fetch all open leads
const openLeads = await fetchLeadList({ filters: [["status", "=", "Open"]], limit_page_length: 500 });
const openCount = openLeads.data.length;
```

### Pipeline Stage Counts (Opportunity)

```ts
GET /api/resource/Opportunity?fields=["name","sales_stage","opportunity_amount","probability"]&filters=[["status","=","Open"]]&limit_page_length=500
```

Then group by `sales_stage` in the Next.js adapter:

```ts
const pipeline = opportunities.reduce((acc, opp) => {
  const stage = opp.sales_stage;
  if (!acc[stage]) acc[stage] = { count: 0, amount: 0 };
  acc[stage].count += 1;
  acc[stage].amount += opp.opportunity_amount;
  return acc;
}, {});
```

---

## Error Shapes and Handling

### PermissionError (403)

```json
{
  "exc_type": "PermissionError",
  "_server_messages": "[{\"message\":\"User <strong>Guest</strong> does not have doctype access...\"}]",
  "_error_message": "No permission for DocType"
}
```

**PKSP handling**: Return safe Persian message: `"شما دسترسی لازم برای این عملیات را ندارید."`

### ValidationError (417)

```json
{
  "exc_type": "ValidationError",
  "_server_messages": "[{\"message\":\"Lead Name is mandatory\"}]"
}
```

**PKSP handling**: Map to field-level Persian validation messages.

### DoesNotExistError (404)

```json
{
  "exc_type": "DoesNotExistError",
  "_error_message": "Lead LEAD-99999 not found"
}
```

**PKSP handling**: Return `"رکورد مورد نظر یافت نشد."` with 404 status.

### DuplicateEntryError (409)

```json
{
  "exc_type": "DuplicateEntryError",
  "_error_message": "Lead LEAD-2026-00042 already exists"
}
```

**PKSP handling**: Return `"این رکورد قبلاً ثبت شده است."`

---

## Adapter Error Normalization Pattern

Every CRM adapter must catch Frappe errors and normalize them:

```ts
// src/domains/crm/adapters/frappe/crm-errors.ts
import { FrappeRequestError } from "@/lib/frappe/errors";

export function normalizeCrmError(error: unknown): FrappeRequestError {
  if (error instanceof FrappeRequestError) {
    return error;
  }
  // Extract exc_type and map to Persian
  const excType = (error as any)?.exc_type ?? "UnknownError";
  const messageMap: Record<string, string> = {
    PermissionError: "شما دسترسی لازم برای این عملیات را ندارید.",
    ValidationError: "اطلاعات وارد شده صحیح نیست. لطفاً بررسی کنید.",
    DoesNotExistError: "رکورد مورد نظر یافت نشد.",
    DuplicateEntryError: "این رکورد قبلاً ثبت شده است.",
  };
  return new FrappeRequestError(
    messageMap[excType] ?? "خطایی رخ داد. لطفاً دوباره تلاش کنید.",
    { cause: error }
  );
}
```

---

## Caching Rules

| Endpoint Type | Cache Policy | Reason |
|--------------|-------------|--------|
| Lead/Opportunity/Customer lists | `no-store` | User-specific, permission-filtered |
| Detail pages | `no-store` | May change between requests |
| Communication timeline | `no-store` | Real-time activity |
| Static reference data (Territory, Industry) | `force-cache` or revalidate | Rarely changes; can be cached briefly |
| Pipeline dashboard | `no-store` | Derived from live data |

**Rule**: Never publicly cache (`Cache-Control: public`) any user-specific CRM data.
