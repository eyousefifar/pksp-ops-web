# ERPNext Introduction

> **Source**: https://docs.frappe.io/erpnext/introduction  
> **Fetched**: 2026-06-10  
> **Purpose**: Offline reference for the PKSP team building the Persian CRM MVP on top of ERPNext.

---

## What is ERPNext?

ERPNext is business management software that helps companies stay on top of their operations, whether it's tracking inventory, managing finances, handling projects, or keeping customers happy. Think of it as the central nervous system for your business, bringing everything together in one place.

Most ERPs are clunky, expensive, and a headache to customize. ERPNext is different. It is **open-source**, **cloud-ready**, and built to be **flexible**. You get the power of an enterprise system without the usual complications.

## Why ERPNext?

Because running a business is already hard enough. Your ERP should not make it harder.

With ERPNext, you get a complete set of tools for all your business needs, built in and ready to use:

1. **A complete suite of tools**: From Assets to Accounting to Inventory, everything you need is built-in.
2. **No vendor lock-in**: Open-source means you own your data and have the freedom to customize.
3. **Easy to use**: A clean, modern interface that doesn't feel like it was built in the '90s.
4. **Cost-effective**: No sky-high licensing fees. Just powerful software that works.

Whether you are a small business or a growing enterprise, ERPNext helps you stay organized, automate the boring stuff, and focus on what really matters — running your business.

## Key Features

ERPNext will help you:

01. Keep track of the financial indicators of the organization.
02. Track all invoices and payments.
03. Know what quantity of product is available in stock.
04. Identify and track your key performance indicators (KPIs).
05. Identify open customer queries.
06. Manage employee payroll.
07. Assign tasks and follow up on them.
08. Maintain a database of all your customers, suppliers, and contacts.
09. Prepare quotations.
10. Track your budgets and spending.
11. Determine effective selling price based on the actual raw material, machinery, and effort cost.
12. Get reminders on maintenance schedules.
13. Publish your website.

And a ton more.

## Under the Hood

- **Frappe Framework**: A full-stack web application framework written in Python and Javascript. The framework provides a robust foundation for building web applications, including a database abstraction layer, user authentication, and a REST API.
- **Frappe UI**: A Vue-based UI library, to provide a modern user interface. The Frappe UI library provides a variety of components that can be used to build single-page applications on top of the Frappe Framework.

## Installation

To install/setup the app, follow the guidelines at the official Frappe documentation.

## Learning and Community

1. **Frappe School** — Learn Frappe Framework and ERPNext from various courses by the maintainers or from the community.
2. **Documentation** — Extensive documentation for ERPNext.
3. **User Forum** — Engage with the community of ERPNext users and service providers.
4. **Telegram Group** — Get instant help from the community of users.

---

## PKSP Relevance

For PKSP's Persian CRM MVP, ERPNext provides:

- **CRM Module** (`Lead`, `Opportunity`, `Customer`, `Contact`, `Communication`) out of the box.
- **REST API** for all DocTypes — no custom backend needed for basic CRM.
- **Workflow engine** for custom transitions if needed later.
- **Permission system** (Role, User Permission, DocType permissions) for data security.
- **File/attachment** support for customer documents.
- **Audit trail** via `Version` and `Communication`.

PKSP builds a **Persian RTL Next.js frontend** on top of these standard ERPNext CRM DocTypes, using the Frappe REST API as the backend-for-frontend.
