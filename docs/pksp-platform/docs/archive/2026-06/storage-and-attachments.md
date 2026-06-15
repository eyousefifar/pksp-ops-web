# Storage and Attachments

## File Storage Backend

Storage is configurable via environment variables:

| Mode | `USE_S3` | Storage Backend | Use Case |
|------|----------|-----------------|----------|
| Local | `False` | `FileSystemStorage` at `media/` | Development, single-instance production with mounted disk |
| S3 | `True` | `S3Storage` via `django-storages` | Multi-instance, higher volume, lifecycle policies |

Current production uses `USE_S3=False` with a Liara-mounted PaaS disk.

## Attachment Upload Flow

```mermaid
sequenceDiagram
    participant User
    participant View
    participant Validator
    participant Service
    participant Storage

    User->>View: Submit form with files
    View->>Validator: validate_uploaded_files()
    Validator->>Validator: Check extension allowlist
    Validator->>Validator: Check file size (default 10MB)
    Validator->>Validator: Check file count (default 5)
    Validator->>Validator: Check MIME type blocklist
    View->>Service: attach_files(record, files, user, module_type)
    Service->>Storage: Save each file via Django FileField
    Service->>DB: Create Attachment record with GenericForeignKey
```

## Attachment Security

- Files are served through an **authenticated Django view** (`AttachmentDownloadView`), not directly from `/media/`.
- The download view verifies the user `can_view` the parent record.
- A `Http404` is returned if the user lacks access or the file is missing.
- File validation uses extension allowlist + size limits + MIME type blocklist.

## Attachment Model

```
Attachment
  file             FileField (stored at attachments/{module_type}/{YYYY/MM}/{HHMMSSffffff}{ext})
  original_name    Original filename (sanitized)
  uploaded_by      FK to User
  uploaded_at      Auto timestamp
  module_type      Which module (procurement, correspondence, payment_claims)
  content_type     GenericForeignKey to any model
  object_id        ID of the related record
  content_mime     Stored MIME type
```

## Configuration

| Env Variable | Default | Description |
|-------------|---------|-------------|
| `ATTACHMENT_MAX_FILE_SIZE_MB` | 10 | Max file size in MB |
| `ATTACHMENT_MAX_FILES_PER_UPLOAD` | 5 | Max files per single upload |
| `ATTACHMENT_ALLOWED_EXTENSIONS` | `.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png` | Allowed extensions |
| `USE_S3` | False | Use S3-compatible storage |
| `AWS_*` | — | S3 configuration when `USE_S3=True` |

## Health Check

The `/healthz/` endpoint verifies storage:

- When `HEALTH_CHECK_MEDIA_STORAGE=True` and `USE_S3=False`: checks that `media/` directory is writable.
- When `USE_S3=True`: skips disk check (S3 health is verified implicitly through Django storages).
