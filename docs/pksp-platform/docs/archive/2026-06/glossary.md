# Glossary

## Organization Structure

| English | Persian | Description |
|---------|---------|-------------|
| Division | معاونت | High-level organizational unit (e.g., توسعه و زیرساخت). Multiple departments belong to one division. |
| Department | واحد | Operational unit within a division. Users belong to a department. |
| Cost Center | مرکز هزینه | Financial tracking code linked to a department. |
| Vendor/Contractor | فروشنده/پیمانکار | External party — a vendor sells goods, a contractor provides services. |

## Roles

| English | Persian | Description |
|---------|---------|-------------|
| Requester | درخواست‌کننده | Creates purchase requests and payment claims. |
| Department Manager | مدیر واحد | Views department records. |
| Division Manager | مدیر معاونت | Reviews purchase requests at the division level. |
| Finance Reviewer | کارشناس مالی | Reviews and approves financial stages, records payments. |
| Management Reviewer | کارشناس مدیریت | Reviews high-value purchase requests above a configured threshold. |
| Procurement Reviewer | کارشناس خرید | Reserved for future procurement workflow expansion. |
| Correspondence Officer | کارشناس مکاتبات | Handles incoming/outgoing/internal letters. |
| Technical Reviewer | کارشناس فنی | Evaluates contractor payment claims. |
| Admin | مدیر سامانه | Full system access, bypasses all permission checks. |

## Workflow Statuses

### Purchase Request

| Status | Persian | Meaning |
|--------|---------|---------|
| draft | پیش‌نویس | Not yet submitted; editable by requester. |
| submitted | ثبت‌شده | Legacy status; not used by current services. |
| division_review | بررسی معاونت | Waiting for division manager approval. |
| management_review | بررسی مدیریت | Waiting for management approval (high-value requests). |
| finance_review | بررسی مالی | Waiting for finance review. |
| approved | تایید شده | Fully approved. |
| rejected | رد شده | Rejected by a reviewer (reason required). |
| returned | عودت شده | Sent back to requester for changes (reason required). |
| cancelled | لغو شده | Cancelled by requester (only from draft/returned). |

### Correspondence (Letter)

| Status | Persian | Meaning |
|--------|---------|---------|
| draft | پیش‌نویس | Not yet submitted. |
| submitted | ثبت‌شده | Legacy status; not used by current services. |
| review | در بررسی | Waiting for correspondence officer. |
| approved | تایید شده | Approved by correspondence officer. |
| rejected | رد شده | Rejected (reason required). |
| returned | عودت شده | Returned for changes (reason required). |
| archived | بایگانی شده | Archived after approval/send. |
| sent | ارسال شده | Marked as physically sent. |

### Payment Claim

| Status | Persian | Meaning |
|--------|---------|---------|
| draft | پیش‌نویس | Not yet submitted. |
| submitted | ثبت‌شده | Legacy status; not used by current services. |
| technical_review | بررسی فنی | Waiting for technical reviewer. |
| finance_review | بررسی مالی | Waiting for finance reviewer. |
| approved | تایید شده | Fully approved. |
| rejected | رد شده | Rejected (reason required). |
| returned | عودت شده | Returned for changes (reason required). |
| paid | پرداخت شده | Payment recorded. |

## Technical Terms

| English | Persian | Description |
|---------|---------|-------------|
| Attachment | پیوست | File uploaded and linked to a record via generic foreign key. |
| Audit Entry | ردیف لاگ فعالیت | Immutable log of an action on a record. |
| Document Number | شماره سند | Auto-generated unique identifier (e.g., `PR-2026-000001`). |
| Generic Foreign Key | کلید خارجی عمومی | Django pattern for linking models to any other model. |
| Modular Monolith | یکپارچه ماژولار | Single Django project with clearly separated internal apps. |
| RTL | راست‌چین | Right-to-left text direction for Persian UI. |
| Timeline | گاهشمار | Chronological list of audit entries on a record detail page. |
