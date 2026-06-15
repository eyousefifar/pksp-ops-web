# URL and Routing Conventions

## URL Patterns

Every business module follows the same URL structure:

| Pattern | View | Name |
|---------|------|------|
| `/module/` | ListView | `module-list` |
| `/module/create/` | Create function | `module-create` |
| `/module/<pk>/` | DetailView | `module-detail` |
| `/module/<pk>/edit/` | Update function | `module-update` |
| `/module/<pk>/actions/<action>/` | Action function | `module-action` |
| `/module/<pk>/print/` | Print DetailView | `module-print` |

## URL Name Conventions

- Use kebab-case for URL names: `purchase-request-detail`, `payment-claim-list`, `letter-action`.
- Use `app_name` namespace in each app's `urls.py`.
- Root URLs in `opsflow/urls.py` use `include()` without namespace (namespacing via unique name prefixes).

## Specific URL Maps

### Procurement

```
/procurement/                          → PurchaseRequestListView
/procurement/create/                   → purchase_request_create
/procurement/<pk>/                     → PurchaseRequestDetailView
/procurement/<pk>/edit/                → purchase_request_update
/procurement/<pk>/actions/<action>/    → purchase_request_action
/procurement/<pk>/print/               → PurchaseRequestPrintView
```

### Correspondence

```
/correspondence/                       → LetterListView
/correspondence/create/                → letter_create
/correspondence/<pk>/                  → LetterDetailView
/correspondence/<pk>/edit/             → letter_update
/correspondence/<pk>/actions/<action>/ → letter_action
/correspondence/<pk>/print/            → LetterPrintView
```

### Payment Claims

```
/payment-claims/                       → PaymentClaimListView
/payment-claims/create/                → payment_claim_create
/payment-claims/<pk>/                  → PaymentClaimDetailView
/payment-claims/<pk>/edit/             → payment_claim_update
/payment-claims/<pk>/actions/<action>/ → payment_claim_action
/payment-claims/<pk>/print/            → PaymentClaimPrintView
```

### Reports

```
/reports/summary/                      → OperationsSummaryReportView
/reports/aging/                        → AgingReportView
/reports/pending/                      → PendingActionsView
```

### Files

```
/files/attachments/<pk>/download/      → AttachmentDownloadView
```

### Auth

```
/login/                                → LoginView
/logout/                               → ConfirmLogoutView
/accounts/profile/                     → ProfileDetailView
```

## Action URLs

Actions are POST-only URLs of the form `/module/<pk>/actions/<action>/`.

Valid actions per module:

| Module | Actions |
|--------|---------|
| Procurement | `submit`, `approve`, `reject`, `return`, `cancel` |
| Correspondence | `submit`, `approve`, `reject`, `return`, `send`, `archive` |
| Payment Claims | `submit`, `approve`, `reject`, `return`, `mark-paid` |

`reject` and `return` require a POST body with a `reason` field.
