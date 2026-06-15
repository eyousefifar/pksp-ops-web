# Django Conventions

## App Structure

Every business module follows this pattern:

```
module_name/
  __init__.py
  apps.py              # AppConfig with verbose_name in Persian
  models.py            # Django models
  views.py             # View functions + class-based views
  forms.py             # ModelForms + inline formsets
  services.py          # Workflow state transition functions
  urls.py              # URL patterns (app_name namespace)
  admin.py             # Django admin registration
  tests.py             # Tests
  migrations/
    __init__.py
    0001_initial.py
```

## Naming

- **Models**: Singular, PascalCase (`PurchaseRequest`, `PaymentClaim`)
- **Model fields**: snake_case, English (`submitted_at`, not `تاریخ_ارسال`)
- **Model verbose_name**: Persian string, singular + plural (`"درخواست خرید"`, `"درخواست‌های خرید"`)
- **Views**: PascalCase for classes (`PurchaseRequestDetailView`), snake_case for functions (`purchase_request_create`)
- **Services**: snake_case functions (`submit_purchase_request`, `approve_payment_claim`)
- **URL names**: kebab-case (`purchase-request-detail`, `payment-claim-list`)
- **Templates**: snake_case matching the module (`procurement/purchase_request_detail.html`)

## Models

```python
class PurchaseRequest(TimeStampedModel):
    class Status(models.TextChoices):
        DRAFT = "draft", "پیش‌نویس"
        # ...

    request_number = models.CharField("شماره درخواست", max_length=20, unique=True, blank=True)
    # verbose_name is the first positional arg (Persian)
    # English field names throughout

    def save(self, *args, **kwargs):
        if not self.request_number:
            self.request_number = generate_document_number("PR")
        super().save(*args, **kwargs)

    def can_view(self, user) -> bool: ...
    def can_edit(self, user) -> bool: ...
```

### Conventions

- All models use `TimeStampedModel` from `core` (auto `created_at`/`updated_at`).
- Business models have `can_view()` and `can_edit()` methods.
- Status fields use Django's `models.TextChoices` with Persian labels.
- `GenericRelation` fields link to attachments, comments, and audit entries.
- `save()` auto-generates document numbers if empty.

## Views

- List views use class-based `ListView` with pagination (10 per page).
- Detail views use class-based `DetailView` with `can_view` check.
- Create/update/action views are function-based with `@login_required` and `@transaction.atomic`.
- Permission denial raises `PermissionDenied` (→ 403) or `Http404` for hidden records.
- Success/error messages use Django messages framework.

## Forms

- ModelForms for create/edit, inline formsets for child records (e.g., PR items).
- Multi-file upload via custom `MultipleFileField`.
- Forms accept a `user` kwarg for department-locking logic.
- Non-admin users with a profile department get a hidden department field.
- Attachment validation happens in `clean_attachments()`.
