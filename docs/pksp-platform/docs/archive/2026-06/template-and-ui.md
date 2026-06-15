# Template and UI Conventions

## Persian-First UI

- All templates use `dir="rtl"` for right-to-left text direction.
- All user-facing strings are in Persian.
- Template files use Persian headings and labels throughout.

## Template Structure

```text
templates/
  base.html                     # Main layout: nav, sidebar, content, footer
  dashboard.html                # Dashboard page
  print_base.html               # Print layout base
  registration/
    login.html                  # Login page
    logout_confirm.html         # Logout confirmation
  accounts/
    profile.html                # User profile
  procurement/
    purchase_request_list.html  # PR list with filters
    purchase_request_detail.html # PR detail with timeline
    purchase_request_form.html  # PR create/edit form
    purchase_request_print.html # PR print view
  correspondence/
    letter_list.html            # Letter list
    letter_detail.html          # Letter detail
    letter_form.html            # Letter create/edit
    letter_print.html           # Letter print view
  payment_claims/               # Same pattern
  reporting/
    pending_actions.html        # User's pending items
    operations_summary.html     # Summary report
    aging_report.html           # Aging/stuck items
    partials/                   # Reusable template fragments
  core/
    pilot_feedback_list.html    # Feedback list
    pilot_feedback_form.html    # Feedback form
  errors/
    403.html                    # Permission denied
    404.html                    # Not found
    500.html                    # Server error
  partials/                     # Global reusable fragments
    attachment_list.html
    activity_timeline.html
    status_badge.html
    pagination.html
    print_attachment_table.html
    print_audit_table.html
```

## Reusable Partials

| Partial | Purpose |
|---------|---------|
| `attachment_list.html` | Displays file attachments with download links |
| `activity_timeline.html` | Chronological audit log for a record |
| `status_badge.html` | Color-coded status badge |
| `pagination.html` | Page navigation |
| `print_attachment_table.html` | Attachment table for print views |
| `print_audit_table.html` | Audit table for print views |

## Breadcrumbs

Every page renders a breadcrumb trail. The pattern is:

```python
context["breadcrumbs"] = [
    ("داشبورد", reverse("dashboard")),
    ("عنوان صفحه والد", reverse("parent-url")),
    ("عنوان صفحه جاری", None),
]
```

## Page Title

Every page sets `context["page_title"]` which renders in the browser tab and as the page heading.

## Status Badge Colors

Status badges use contextual CSS classes:

- Draft/Returned: `warning`
- Under review: `info`
- Approved/Paid/Sent: `success`
- Rejected/Cancelled: `danger`
- Archived: `secondary`

## Date/Time Display

- Template timestamps render in Jalali/Persian via the `persian_datetime` template filter.
- Storage and CSV exports remain standard Gregorian/datetime values.
- The `persian_dates` templatetag is registered as a built-in (available in all templates without `{% load %}`).
