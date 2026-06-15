app_name = "pksp_erp"
app_title = "PKSP ERP"
app_publisher = "PKSP Team"
app_description = "PKSP ERPNext custom app for document management, workflows, and integrations"
app_email = "dev@pksp.local"
app_license = "mit"

# App version is read from __init__.py
# app_version = "0.1.0"

# Includes in <head>
# app_include_css = "/assets/pksp_erp/css/pksp_erp.css"
# app_include_js = "/assets/pksp_erp/js/pksp_erp.js"

# include js, css files in header of web template
# web_include_css = "/assets/pksp_erp/css/pksp_erp.css"
# web_include_js = "/assets/pksp_erp/js/pksp_erp.js"

# include custom scss in every website theme (without file extension ".scss")
# website_theme_scss = "pksp_erp/public/scss/website"

# include js, css files in header of web form
# webform_include_js = {"Doctype": "public/js/doctype.js"}
# webform_include_css = {"Doctype": "public/css/doctype.css"}

# include js in page
# page_js = {"page" : "public/js/file.js"}

# include js in doctype views
# doctype_js = {"Doctype" : "public/js/doctype.js"}
# doctype_list_js = {"Doctype" : "public/js/doctype_list.js"}
# doctype_tree_js = {"Doctype" : "public/js/doctype_tree.js"}
# doctype_calendar_js = {"Doctype" : "public/js/doctype_calendar.js"}

# Home Pages
# ----------

# application home page (will override Website Settings)
# home_page = "login"

# website user home page (by Role)
# role_home_page = {
# 	"Role": "home_page"
# }

# Generators
# ----------

# automatically create page for each record of this doctype
# website_generators = ["Web Page"]

# Installation
# ------------

before_install = "pksp_erp.setup.install.before_install"
after_install = "pksp_erp.setup.install.after_install"

# Uninstallation
# --------------
# before_uninstall = "pksp_erp.setup.uninstall.before_uninstall"
# after_uninstall = "pksp_erp.setup.uninstall.after_uninstall"

# Desk Notifications
# ------------------
# See frappe.core.notifications.get_notification_config

# notification_config = "pksp_erp.notifications.get_notification_config"

# Permissions
# -----------
# evaluated in sequence; higher number == higher priority

permission_query_conditions = {
	"PKSP Document": "pksp_erp.permissions.get_permission_query_conditions",
}

has_permission = {
	"PKSP Document": "pksp_erp.permissions.has_permission",
}

# DocType Class
# ---------------
# Override standard doctype classes

# override_doctype_class = {
# 	"ToDo": "custom_app.overrides.CustomToDo"
# }

# Document Events
# ---------------
# Hook on document methods and events

# doc_events = {
# 	"*": {
# 		"on_update": "method",
# 		"on_cancel": "method",
# 		"on_trash": "method"
# 	}
# }

# Scheduled Tasks
# ---------------

# scheduler_events = {
# 	"all": [
# 		"pksp_erp.tasks.all"
# 	],
# 	"daily": [
# 		"pksp_erp.tasks.daily"
# 	],
# 	"hourly": [
# 		"pksp_erp.tasks.hourly"
# 	],
# 	"weekly": [
# 		"pksp_erp.tasks.weekly"
# 	]
# 	"monthly": [
# 		"pksp_erp.tasks.monthly"
# 	]
# }

# Testing
# -------

# before_tests = "pksp_erp.setup.tests.before_tests"

# Overriding Methods
# ------------------------------
#
# override_whitelisted_methods = {
# 	"frappe.desk.doctype.event.event.get_events": "pksp_erp.event.get_events"
# }
#
#
# each overriding function accepts a `data` argument,
# which contains all the request data

# exempt linked doctypes from being automatically cancelled
#
# auto_cancel_exempted_doctypes = ["Auto Repeat"]

# User Data Protection
# --------------------

user_data_fields = [
    {
        "doctype": "PKSP Document",
        "filter_by": "current_owner",
        "redact_fields": ["description", "impact_note"],
        "partial": 1,
    },
]

# Authentication and authorization
# --------------------------------

# auth_hooks = [
# 	"pksp_erp.auth.validate"
# ]
