# ERPNext CRM DocType Field Reference

> **Compiled from**: ERPNext v16 schema conventions, Frappe DocType documentation, and live API inspection  
> **Date**: 2026-06-10  
> **Purpose**: Offline field reference for Zod schema authoring in PKSP Next.js CRM domain.

---

## Lead

**Module**: CRM  
**Table**: `tabLead`  
**Naming**: Naming Series (e.g., `LEAD-2026-#####`)

### Core Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | Data (ID) | Auto | Naming series generated |
| `lead_name` | Data | Yes | Person or company name |
| `company_name` | Data | No | Organization name |
| `job_title` | Data | No | Position/title |
| `gender` | Link → Gender | No | |
| `source` | Link → Lead Source | No | Website, Referral, Campaign, etc. |
| `status` | Select | No | `Open`, `Replied`, `Opportunity`, `Quotation`, `Lost Quotation`, `Interested`, `Converted`, `Do Not Contact` |
| `territory` | Link → Territory | No | Geographic/market segment |
| `industry` | Link → Industry Type | No | Business sector |
| `market_segment` | Link → Market Segment | No | Target segment |
| `annual_revenue` | Currency | No | Estimated revenue |
| `no_of_employees` | Select | No | `1-10`, `11-50`, `51-200`, `201-500`, `501-1000`, `1000+` |
| `website` | Data | No | Company URL |
| `email_id` | Data | No | Primary email |
| `phone` | Data | No | Landline |
| `mobile_no` | Data | No | Mobile |
| `fax` | Data | No | Fax number |
| `address_title` | Data | No | Address label |
| `address_line1` | Data | No | Street address |
| `address_line2` | Data | No | Additional address line |
| `city` | Data | No | City |
| `state` | Data | No | State/Province |
| `country` | Link → Country | No | |
| `pincode` | Data | No | Postal code |
| `notes` | Text Editor | No | Free-form notes |
| `request_type` | Select | No | `Product Enquiry`, `Request for Information`, `Other` |

### System Fields (all DocTypes)

| Field | Type | Notes |
|-------|------|-------|
| `owner` | Data | Created by user |
| `creation` | Datetime | Created at (server timezone) |
| `modified` | Datetime | Last modified at |
| `modified_by` | Data | Last modified by |
| `docstatus` | Int | `0`=Draft, `1`=Submitted, `2`=Cancelled |
| `idx` | Int | Display index |

---

## Opportunity

**Module**: CRM  
**Table**: `tabOpportunity`  
**Naming**: Naming Series (e.g., `CRM-OPP-2026-#####`)

### Core Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | Data (ID) | Auto | Naming series |
| `opportunity_from` | Select | Yes | `Lead` or `Customer` |
| `party_name` | Dynamic Link | Yes | Links to Lead or Customer based on `opportunity_from` |
| `customer_name` | Data | No | Display name (read-only) |
| `status` | Select | No | `Open`, `Quotation`, `Converted`, `Lost`, `Replied`, `Closed` |
| `opportunity_type` | Link → Opportunity Type | No | `Sales`, `Support`, etc. |
| `source` | Link → Lead Source | No | Origin |
| `sales_stage` | Link → Sales Stage | No | Pipeline stage |
| `expected_closing` | Date | No | Forecast close date (ISO: `YYYY-MM-DD`) |
| `probability` | Float | No | Likelihood % (0-100) |
| `opportunity_amount` | Currency | No | Expected revenue |
| `currency` | Link → Currency | No | Default company currency |
| `contact_person` | Link → Contact | No | Primary contact |
| `contact_email` | Data | No | Email (read from contact) |
| `contact_mobile` | Data | No | Mobile (read from contact) |
| `with_items` | Check | No | If opportunity has line items |
| `title` | Data | No | Display title |

### Child Table: Opportunity Item (`items`)

| Field | Type | Notes |
|-------|------|-------|
| `item_code` | Link → Item | Product/service |
| `item_name` | Data | Display name |
| `qty` | Float | Quantity |
| `uom` | Link → UOM | Unit of measure |
| `rate` | Currency | Price per unit |
| `amount` | Currency | `qty * rate` |

---

## Customer

**Module**: Selling / CRM  
**Table**: `tabCustomer`  
**Naming**: Based on `customer_name` (or naming series if configured)

### Core Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | Data (ID) | Auto | Customer code |
| `customer_name` | Data | Yes | Display name |
| `customer_type` | Select | Yes | `Company` or `Individual` |
| `customer_group` | Link → Customer Group | Yes | Segment |
| `territory` | Link → Territory | Yes | Market region |
| `gender` | Link → Gender | No | If individual |
| `lead_name` | Link → Lead | No | Source lead |
| `opportunity_name` | Link → Opportunity | No | Source opportunity |
| `account_manager` | Link → User | No | Assigned internal owner |
| `default_currency` | Link → Currency | No | Transaction currency |
| `default_price_list` | Link → Price List | No | Pricing tier |
| `language` | Link → Language | No | Communication language |
| `tax_id` | Data | No | Tax/VAT ID |
| `mobile_no` | Data | No | Primary mobile |
| `email_id` | Data | No | Primary email |
| `customer_primary_contact` | Link → Contact | No | Main contact person |
| `customer_primary_address` | Link → Address | No | Main address |
| `loyalty_program` | Link → Loyalty Program | No | If applicable |
| `marketing` | Check | No | Marketing opt-in |
| `disabled` | Check | No | Soft-delete |

---

## Contact

**Module**: CRM / Utilities  
**Table**: `tabContact`  
**Naming**: Based on `first_name` + `last_name`

### Core Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | Data (ID) | Auto | Contact ID |
| `first_name` | Data | Yes | First name |
| `last_name` | Data | No | Last name |
| `salutation` | Link → Salutation | No | Mr., Mrs., Dr., etc. |
| `designation` | Data | No | Job title |
| `gender` | Link → Gender | No | |
| `company_name` | Data | No | Organization |
| `email_id` | Data | No | Primary email |
| `user` | Link → User | No | Linked system user |
| `status` | Select | No | `Passive`, `Open`, `Replied` |
| `phone` | Data | No | Primary phone |
| `mobile_no` | Data | No | Mobile |
| `is_primary_contact` | Check | No | Flag |
| `is_billing_contact` | Check | No | Flag |

### Child Table: Contact Email (`email_ids`)

| Field | Type | Notes |
|-------|------|-------|
| `email_id` | Data | Email address |
| `is_primary` | Check | Primary flag |

### Child Table: Contact Phone (`phone_nos`)

| Field | Type | Notes |
|-------|------|-------|
| `phone` | Data | Phone number |
| `is_primary_phone` | Check | Primary flag |
| `is_primary_mobile_no` | Check | Primary mobile flag |

### Dynamic Link Table: Contact Links (`links`)

Links this contact to other DocTypes:

| Field | Type | Notes |
|-------|------|-------|
| `link_doctype` | Link → DocType | e.g., `Customer`, `Lead`, `Supplier` |
| `link_name` | Dynamic Link | Name of linked document |
| `link_title` | Data | Display title |

---

## Communication

**Module**: Core / CRM  
**Table**: `tabCommunication`  
**Naming**: UUID / hash

### Core Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | Data (ID) | Auto | Communication ID |
| `subject` | Data | No | Subject line |
| `communication_type` | Select | Yes | `Communication`, `Comment`, `Feedback`, `Automated Message` |
| `communication_medium` | Select | No | `Email`, `Phone`, `Chat`, `Meeting`, `SMS`, `Event`, `Visit`, `Other` |
| `status` | Select | No | `Open`, `Replied`, `Closed` |
| `sent_or_received` | Select | No | `Sent`, `Received` |
| `sender` | Data | No | From address/identifier |
| `recipients` | Code | No | To addresses (JSON array string) |
| `cc` | Code | No | CC addresses |
| `bcc` | Code | No | BCC addresses |
| `content` | Text Editor | No | Body/content |
| `phone_no` | Data | No | For phone-based communication |
| `user` | Link → User | No | Acting user |
| `reference_doctype` | Link → DocType | No | Linked document type |
| `reference_name` | Data | No | Linked document name |
| `timeline_doctype` | Link → DocType | No | For timeline display |
| `timeline_name` | Data | No | Timeline record name |
| `timeline_hide` | Check | No | Hide from timeline |

---

## Status Registry for PKSP Persian UI

Map ERPNext internal statuses to Persian labels:

| DocType | Internal Status | Persian Label | Color Intent |
|---------|----------------|---------------|--------------|
| Lead | `Open` | جدید | info |
| Lead | `Replied` | پاسخ داده شده | warning |
| Lead | `Opportunity` | تبدیل به فرصت | success |
| Lead | `Quotation` | پیش‌فاکتور ارسال شد | info |
| Lead | `Lost Quotation` | پیش‌فاکتور رد شد | danger |
| Lead | `Interested` | علاقه‌مند | warning |
| Lead | `Converted` | تبدیل به مشتری | success |
| Lead | `Do Not Contact` | عدم تماس | neutral |
| Opportunity | `Open` | باز | info |
| Opportunity | `Quotation` | پیش‌فاکتور | warning |
| Opportunity | `Converted` | تبدیل شد | success |
| Opportunity | `Lost` | از دست رفت | danger |
| Opportunity | `Replied` | پاسخ داده شد | warning |
| Opportunity | `Closed` | بسته شده | neutral |
| Communication | `Open` | باز | info |
| Communication | `Replied` | پاسخ داده شده | warning |
| Communication | `Closed` | بسته شده | neutral |

---

## Zod Schema Mapping

All fields above must be mapped to Zod schemas in `src/domains/crm/model.ts`. Key rules:

- `Link` fields → `z.string().optional()` or `z.string()` if required
- `Select` fields → `z.enum([...])`
- `Data` fields → `z.string().max(140).optional()`
- `Text Editor` fields → `z.string().optional()`
- `Currency` / `Float` fields → `z.number().min(0).optional()`
- `Date` fields → `z.string().regex(/\d{4}-\d{2}-\d{2}/)` for ISO, converted to Jalali for display
- `Check` fields → `z.boolean().optional()`
- `Int` fields → `z.number().int().optional()`
- `Datetime` fields → `z.string().datetime().optional()` (server timestamps)

Child tables → `z.array(childSchema)`
