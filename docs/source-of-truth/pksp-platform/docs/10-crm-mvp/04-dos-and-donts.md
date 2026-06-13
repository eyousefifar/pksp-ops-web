# 04 — DO's and DON'Ts for CRM Development

> **Status**: Coding standard  
> **Date**: 2026-06-10  
> **Extends**: [Next.js Persian Frontend Architecture](../../../04-code-standards/nextjs-persian-frontend-architecture.md) and [Frappe ERPNext Backend Standards](../../../04-code-standards/frappe-erpnext-backend-standards.md)

---

## DO

### Architecture

- **DO** keep CRM as a first-class domain under `src/domains/crm/` with the same folder contract as `documents/`.
- **DO** reuse the existing Frappe client, auth layer, Jalali helpers, and UI primitives.
- **DO** treat the `documents/` domain as the proven template — copy its structure, naming, and density.
- **DO** keep route files (`page.tsx`, `layout.tsx`) thin. They should only import and render screen components.

### Server vs Client Components

- **DO** use Server Components for list pages, detail pages, and any page that loads data from Frappe.
- **DO** use Client Components only for: form state, dialogs, tabs, filters, table column state, optimistic UI, and browser APIs.
- **DO** extract interactive parts into small client components rather than marking an entire page `"use client"`.

### Data & API

- **DO** call Frappe APIs only from server components, server actions, or route handlers.
- **DO** validate every Frappe response with Zod at the adapter boundary.
- **DO** validate every user input with Zod before sending to Frappe.
- **DO** use `revalidatePath()` after successful mutations to refresh server component data.
- **DO** normalize all Frappe errors into safe Persian messages via `normalizeCrmError()`.
- **DO** use `encodeURIComponent()` for path parameters and `JSON.stringify()` for array query parameters.

### Dates

- **DO** display Jalali dates to users using `formatJalaliDateTime()` from `src/lib/jalali/`.
- **DO** store and send ISO date strings (`YYYY-MM-DD`) to Frappe.
- **DO** accept Persian/Arabic digits in form inputs and normalize to ASCII before validation.

### Persian UI

- **DO** put all Persian copy in `src/domains/crm/copy.ts` or inherit from `src/i18n/fa.ts`.
- **DO** use the status badge registry for every workflow/status field.
- **DO** show empty states with a clear next action in Persian.
- **DO** show error states that explain what happened and what the user can do.
- **DO** use explicit Persian text (not icon-only) for final workflow actions like "تبدیل به مشتری" or "علامت‌گذاری به عنوان از دست رفته".
- **DO** ensure RTL layout works on desktop, tablet, and mobile widths.

### Forms

- **DO** use React Hook Form + Zod resolver for all create/edit forms.
- **DO** show field-level validation messages in Persian near the field.
- **DO** disable submit buttons while pending and show loading state.
- **DO** redirect to detail page after successful creation.
- **DO** pre-populate linked fields (e.g., when converting a Lead to Opportunity, pass the Lead name).

### Permissions

- **DO** rely on ERPNext's role/DocType permissions as the final authority.
- **DO** hide create buttons if the user lacks create permission.
- **DO** show forbidden actions as hidden or disabled with a tooltip reason.
- **DO** test that lists do not leak records the user should not see.

### Testing

- **DO** write a Zod schema test for every new model before writing screens.
- **DO** write component tests for empty, loading, error, and permission states.
- **DO** write at least one Playwright e2e test per critical journey (create lead → view → convert to opportunity).
- **DO** test Persian labels are present and RTL layout is correct in browser.

### Performance

- **DO** use `Promise.all()` for independent parallel fetches (e.g., lead detail + communications).
- **DO** paginate lists with `limit_page_length` and `limit_start`.
- **DO** cache static reference data (Territory, Industry, Sales Stage) with `force-cache` or short revalidation.

---

## DON'T

### Architecture

- **DON'T** create a generic "CRMEntity" abstraction that tries to unify Lead, Opportunity, Customer, and Contact. They are distinct DocTypes with distinct fields and lifecycles.
- **DON'T** put CRM business logic in `page.tsx` route files.
- **DON'T** deep-import another domain's adapters or model. If cross-domain data is needed (e.g., Documents linked to a Customer), use explicit gateway functions.

### Server vs Client Components

- **DON'T** put `"use client"` at the top of a whole page just because one button is interactive.
- **DON'T** fetch data in client components. Data fetching belongs in server components or server actions.

### Data & API

- **DON'T** expose Frappe API keys, API secrets, or session IDs to browser JavaScript.
- **DON'T** let frontend permission checks replace backend permission checks.
- **DON'T** store CRM state (lead status, opportunity stage, customer data) only in Next.js. Frappe is the authority.
- **DON'T** use `any` at Frappe boundaries. Use `unknown` + Zod validation.
- **DON'T** show raw Frappe `exc` stack traces or `_error_message` strings to users.
- **DON'T** forget to handle the case where a Lead/Opportunity/Customer is deleted in Frappe but the user still has a Next.js URL bookmarked.

### Dates

- **DON'T** send Jalali date strings to Frappe.
- **DON'T** store Persian-formatted dates in Next.js state or databases.
- **DON'T** use one-off date parsing logic. Always use `src/lib/jalali/format.ts`.

### Persian UI

- **DON'T** hard-code Persian labels inside adapter files, server actions, or API functions.
- **DON'T** use hidden English fallback text in Persian screens.
- **DON'T** render private customer data in statically cached pages.
- **DON'T** use icon-only buttons for destructive or irreversible actions without Persian tooltips.

### Forms

- **DON'T** allow form submission while validation is running.
- **DON'T** clear form data on server error — preserve user input so they can fix and retry.
- **DON'T** show generic "خطا" messages. Show specific Persian messages mapped from Frappe error types.

### Permissions

- **DON'T** rely on UI-hidden buttons as a security control.
- **DON'T** assume that because a user can see a list, they can see every field in the detail view. Test field-level visibility.

### Testing

- **DON'T** skip testing the forbidden-action path (user tries to edit a lead they don't own).
- **DON'T** skip mobile/RTL browser checks.
- **DON'T** call a phase complete without passing relevant tests.

### Performance

- **DON'T** fetch all records and filter in memory for large datasets. Use Frappe `filters` and pagination.
- **DON'T** publicly cache (`Cache-Control: public`) any user-specific CRM data.
- **DON'T** make sequential API calls when they can be parallel (`Promise.all`).

---

## CRM-Specific DON'Ts

- **DON'T** create a custom DocType for CRM entities when ERPNext's standard `Lead`, `Opportunity`, `Customer`, `Contact` already exist and match the need.
- **DON'T** build a complex pipeline drag-and-drop UI in Phase 1. Start with a simple column-based view.
- **DON'T** implement email sending from Next.js. Use Frappe's `Communication` DocType for activity logging; email integration is post-MVP.
- **DON'T** build custom reporting before the core CRUD screens are stable.
- **DON'T** try to sync CRM data to an external database or cache. Frappe is the source of truth.
- **DON'T** add AI features, chatbots, or OCR to the CRM MVP. Keep it boring and reviewable.
