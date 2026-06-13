# Frappe REST API Reference

> **Source**: https://docs.frappe.io/framework/user/en/api/rest  
> **Fetched**: 2026-06-10  
> **Purpose**: Offline API reference for PKSP Next.js BFF integration with ERPNext CRM.

---

## Authentication

### Token Based Authentication

A token is a pair of API Key and API Secret.

1. Go to User list and open a user.
2. Click on the "Settings" tab.
3. Expand the API Access section and click on Generate Keys.
4. Copy the API Secret (shown once).
5. Note the API Key field value.

Pass `token api_key:api_secret` in the `Authorization` header:

```bash
curl http://<base-url>/api/method/frappe.auth.get_logged_user \
  -H "Authorization: token api_key:api_secret"
```

### Password Based Authentication

```bash
# Login
curl --cookie-jar snowcookie --request POST \
  "http://<base-url>/api/method/login" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  --data-raw '{ "usr" : "<username>", "pwd": "<password>" }'

# Use session
curl --cookie snowcookie --request POST \
  "http://<base-url>/api/method/frappe.auth.get_logged_user" \
  -H 'Accept: application/json'
```

### Access Token (OAuth)

Use `Bearer access_token` in the `Authorization` header.

---

## Required Headers

```json
{
  "Accept": "application/json",
  "Content-Type": "application/json"
}
```

---

## Listing Documents

```
GET /api/resource/:doctype
```

Returns 20 records by default, only `name` field.

### Select Fields

```
GET /api/resource/:doctype?fields=["field1", "field2"]
```

### Expand Link Fields

```
GET /api/resource/:doctype?expand=["priority"]
```

### Filters

```
GET /api/resource/:doctype?filters=[["field1", "=", "value1"], ["field2", ">", "value2"]]
```

- `filters` joins with **AND**
- `or_filters` joins with **OR**
- Operators: `=`, `!=`, `<`, `>`, `<=`, `>=`, `like`, `not like`, `in`, `not in`, `is`, `between`

### Sorting

```
GET /api/resource/:doctype?order_by=title%20desc
```

### Pagination

```
GET /api/resource/:doctype?limit_start=5&limit_page_length=10
```

- `limit` is alias for `limit_page_length` (v13 compat)

### Format Options

```
GET /api/resource/:doctype?as_dict=False   # returns List[List]
GET /api/resource/:doctype?debug=True      # returns SQL query in exc
```

---

## CRUD Operations

### Create

```bash
POST /api/resource/:doctype

# Body
{"description": "New ToDo"}
```

Response:
```json
{
  "data": {
    "name": "af2e2d0e33",
    "owner": "Administrator",
    "creation": "2019-06-03 14:19:00.281026",
    "modified": "2019-06-03 14:19:00.281026",
    "status": "Open",
    "doctype": "ToDo"
  }
}
```

### Read

```bash
GET /api/resource/:doctype/:name
```

### Read with Expanded Links

```bash
GET /api/resource/:doctype/:name?expand_links=True
```

### Update

```bash
PUT /api/resource/:doctype/:name

# Body — only changed fields needed
{"description": "New description"}
```

### Delete

```bash
DELETE /api/resource/:doctype/:name
```

Response: `{"message": "ok"}`

---

## Remote Method Calls

Call whitelisted Python methods:

```bash
GET /api/method/frappe.auth.get_logged_user
```

Rules:
- Use `GET` for reads
- Use `POST` for state-changing operations (auto-commits)
- Response has `message` key on success
- Error response has `exc` (stack trace) and `exc_type`

---

## File Uploads

```bash
curl -X POST \
  http://<base-url>/api/method/upload_file \
  -H 'Accept: application/json' \
  -H 'Authorization: token xxxx:yyyy' \
  -F file=@/path/to/file/file.png
```

---

## API v2 (Frappe v15+)

### RPC v2

```
/api/v2/method/login
/api/v2/method/logout
/api/v2/method/ping
/api/v2/method/upload_file
/api/v2/method/dotted.path.to.method
/api/v2/method/<doctype>/<method>
/api/v2/method/run_doc_method
```

### REST v2 — Document Operations

```
POST   /api/v2/document/{doctype}           # Create
GET    /api/v2/document/{doctype}/{name}/   # Read
PATCH  /api/v2/document/{doctype}/{name}/   # Update
DELETE /api/v2/document/{doctype}/{name}/   # Delete
GET    /api/v2/document/{doctype}/{name}/copy
GET    /api/v2/document/{doctype}/{name}/method/{method}
```

### REST v2 — DocType Operations

```
GET /api/v2/doctype/{doctype}/meta    # Metadata
GET /api/v2/doctype/{doctype}/count   # Record count
GET /api/v2/document/{doctype}        # List with pagination
```

---

## CRM-Specific API Patterns

### List Leads with Filters

```bash
GET /api/resource/Lead?fields=["name","lead_name","company_name","status","email_id","phone","source","territory","modified"]&filters=[["status","!=","Converted"],["status","!=","Do Not Contact"]]&order_by=modified%20desc&limit_page_length=20
```

### Get Lead Detail

```bash
GET /api/resource/Lead/LEAD-2026-00001?expand_links=True
```

### Create Lead

```bash
POST /api/resource/Lead

{
  "lead_name": "Ali Rezaei",
  "company_name": "Test Co",
  "email_id": "ali@test.com",
  "phone": "+98-21-12345678",
  "source": "Website",
  "status": "Open",
  "territory": "Tehran"
}
```

### Update Lead Status

```bash
PUT /api/resource/Lead/LEAD-2026-00001

{
  "status": "Replied"
}
```

### List Opportunities

```bash
GET /api/resource/Opportunity?fields=["name","customer_name","opportunity_amount","sales_stage","status","expected_closing","probability","modified"]&order_by=modified%20desc
```

### Get Customer with Contacts

```bash
GET /api/resource/Customer/CUST-2026-00001?expand_links=True
```

### List Communications for a Record

```bash
GET /api/resource/Communication?fields=["name","subject","communication_medium","communication_type","sent_or_received","creation","user","content"]&filters=[["reference_doctype","=","Lead"],["reference_name","=","LEAD-2026-00001"]]&order_by=creation%20desc
```

### Count Leads by Status

```bash
GET /api/v2/doctype/Lead/count?filters=[["status","=","Open"]]
```

---

## Error Handling

### Permission Error

```json
{
  "exc_type": "PermissionError",
  "_server_messages": "[...]",
  "_error_message": "No permission for DocType"
}
```

### Validation Error

```json
{
  "exc_type": "ValidationError",
  "_server_messages": "[...]"
}
```

### DoesNotExistError

```json
{
  "exc_type": "DoesNotExistError",
  "_error_message": "Lead LEAD-99999 not found"
}
```

**PKSP Rule**: All Frappe errors must be normalized into safe Persian UI messages in `src/lib/frappe/errors.ts`. Never show raw `exc` or stack traces to users.
