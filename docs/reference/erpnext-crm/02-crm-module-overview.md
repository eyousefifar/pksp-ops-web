# ERPNext CRM Module Overview

> **Source**: https://docs.frappe.io/erpnext/user/manual/en/CRM  
> **Fetched**: 2026-06-10  
> **Purpose**: Offline reference for the PKSP Persian CRM MVP scope.

---

The CRM module in ERPNext is designed to enhance customer interactions and streamline sales processes.

## Core Capabilities

### 1. Lead Management
Capture, track, and nurture potential leads through various stages of the sales funnel.

**Key DocType**: `Lead`

**Typical fields**:
- `lead_name` — person or organization name
- `company_name` — organization name
- `email_id` — primary email
- `phone` — phone number
- `mobile_no` — mobile number
- `source` — how the lead was acquired (e.g., "Website", "Referral", "Campaign")
- `status` — lead lifecycle state
- `territory` — geographic/market segment
- `industry` — business sector
- `market_segment` — target segment
- `annual_revenue` — estimated revenue
- `no_of_employees` — organization size
- `website` — company website
- `address_html` / `contact_html` — rendered address/contact info
- `title` — salutation + name

**Standard Statuses** (may vary by version):
- `Open` — new lead, not yet contacted
- `Replied` — initial contact made
- `Opportunity` — converted to opportunity
- `Quotation` — quotation sent
- `Lost Quotation` — quotation not accepted
- `Interested` — showing interest
- `Converted` — became a customer
- `Do Not Contact` — opted out

### 2. Opportunity Tracking
Manage sales opportunities, track progress, and forecast potential revenue.

**Key DocType**: `Opportunity`

**Typical fields**:
- `opportunity_from` — "Lead" or "Customer"
- `party_name` — linked Lead or Customer name
- `customer_name` — display name
- `status` — opportunity state
- `opportunity_type` — e.g., "Sales", "Support"
- `source` — origin
- `sales_stage` — pipeline stage
- `expected_closing` — forecast close date
- `probability` — likelihood of close (%)
- `opportunity_amount` — expected revenue
- `currency` — amount currency
- `items` — child table of opportunity line items (if product-based)
- `contact_person` — linked Contact
- `contact_email` / `contact_mobile` — communication details

**Standard Statuses**:
- `Open` — active opportunity
- `Quotation` — quotation created
- `Converted` — became a customer/order
- `Lost` — opportunity lost
- `Replied` — responded to
- `Closed` — manually closed

**Sales Stages** (configurable):
- Prospect
- Qualification
- Proposal/Quotation
- Negotiation
- Closed (Won/Lost)

### 3. Customer Management
Maintain detailed customer profiles, including contact information, transaction history, and communication logs.

**Key DocType**: `Customer`

**Typical fields**:
- `customer_name` — display name
- `customer_type` — "Company" or "Individual"
- `customer_group` — segment (e.g., "Commercial", "Individual")
- `territory` — market region
- `gender` — if individual
- `lead_name` — linked source Lead
- `opportunity_name` — linked source Opportunity
- `account_manager` — assigned internal owner
- `default_currency` — transaction currency
- `default_price_list` — pricing tier
- `language` — communication language
- `tax_id` — tax/VAT identifier
- `primary_address` / `primary_contact` — main location/person
- `mobile_no` / `email_id` — primary contact details
- `customer_primary_contact` — linked Contact DocType
- `customer_primary_address` — linked Address DocType
- `loyalty_program` — if using loyalty
- `marketing` — opt-in flag
- `disabled` — soft-delete flag

### 4. Activity Management
Schedule and track meetings, calls, and follow-ups to ensure effective customer engagement.

**Key DocType**: `Communication`

**Typical fields**:
- `subject` — activity subject
- `communication_type` — "Communication", "Comment", "Feedback"
- `communication_medium` — "Email", "Phone", "Chat", "Meeting", "SMS", "Event", "Visit"
- `status` — delivery/read status
- `sent_or_received` — "Sent" or "Received"
- `email_account` — linked email account
- `sender` — from address
- `recipients` — to addresses
- `cc` / `bcc` — copied addresses
- `content` — body/content
- `timeline_hide` — whether to hide from timeline
- `timeline_doctype` / `timeline_name` — linked record for timeline display
- `reference_doctype` / `reference_name` — linked ERP document
- `user` — acting user
- `phone_no` — for phone calls

### 5. Quotations and Sales Orders
Generate and manage quotes and sales orders to streamline the sales process and ensure accurate order fulfillment.

**Key DocTypes**: `Quotation`, `Sales Order`

These are part of the **Selling** module but deeply integrated with CRM. For the CRM MVP, they may be out of scope unless the sales pipeline includes quotation-to-order tracking.

### 6. Reports and Analytics
Access comprehensive reports and analytics to gain insights into sales performance, customer behavior, and CRM effectiveness.

**Standard Reports**:
- Lead Details
- Opportunity Pipeline
- Sales Funnel
- Lost Opportunity
- Customer Acquisition and Loyalty
- Lead Source
- Prospects Engaged But Not Converted

## CRM Module Integration Map

```
Lead ──converts_to──> Opportunity ──converts_to──> Customer
  │                        │                          │
  │                        │                          │
  └────> Communication <───┴────> Communication <──────┘
            │
            └── Contact (person) ──> Address (location)
```

## PKSP CRM MVP Scope

For the Persian CRM MVP, the focus is on:

| Priority | DocType | Screens |
|----------|---------|---------|
| P0 | `Lead` | List, Detail, Create, Edit, Convert to Opportunity |
| P0 | `Opportunity` | List, Detail, Create, Edit, Pipeline view |
| P0 | `Customer` | List, Detail, Create, Edit |
| P0 | `Contact` | List, Detail, Create, Edit (linked to Customer/Lead) |
| P1 | `Communication` | Activity timeline on Lead/Opportunity/Customer detail |
| P2 | `Quotation` | Optional — if sales pipeline includes quotes |
| P2 | Reports | Pipeline dashboard, conversion metrics |

All screens are **Persian RTL**, use **Jalali dates for display**, and **ISO dates for storage**. All data is read/written through the **Frappe REST API** from Next.js server-side code.
