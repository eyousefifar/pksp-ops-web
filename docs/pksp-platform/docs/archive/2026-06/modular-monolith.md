# Modular Monolith

## Rationale

Opsflow is a **modular monolith** — a single Django project with clearly separated internal apps. This avoids the complexity of microservices (network overhead, data consistency, deployment coordination) while maintaining clear module boundaries.

## App Boundaries

Each business app follows a consistent internal structure:

```
app_name/
  __init__.py
  apps.py
  models.py        # Data model with can_view / can_edit
  views.py         # View functions and class-based views
  forms.py         # Django ModelForms + inline formsets
  services.py      # State transition functions (the workflow logic)
  urls.py          # URL patterns
  admin.py         # Django admin config
  tests.py         # Tests
  migrations/      # Database migrations
```

## Shared Core

The `core` app provides shared infrastructure consumed by all business modules:

- **Organization model** — Division, Department, CostCenter, VendorOrContractor
- **Attachments** — GenericForeignKey-based file uploads with validation
- **Comments** — GenericForeignKey-based notes on any record
- **Document numbering** — Thread-safe auto-incrementing document numbers (`PR-2026-000001`)
- **Pilot feedback** — Authenticated user feedback capture

## Separation Boundaries

| Rule | Rationale |
|------|-----------|
| Business modules do not import each other's models | Prevents coupling between workflows |
| All business modules import from `core` and `accounts` | Shared infrastructure is stable |
| Business modules import from `auditlog` | Audit is universal |
| Reporting imports from all business modules | Reporting is a read-only consumer |
| No circular imports between business apps | Enforced by architecture |

## If More Scale Is Needed

The monolith can be split incrementally:

1. Move a business module to its own Django service with its own database.
2. Replace direct model imports with HTTP calls or messages.
3. Keep the shared core as a library or shared service.

This is not planned but the architecture does not prevent it.
