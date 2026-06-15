import frappe
from frappe.model.document import Document


class PKSPDocument(Document):
    def before_insert(self):
        self.created_by = frappe.session.user
        self.created_at = frappe.utils.now()

    def before_save(self):
        self.modified_by = frappe.session.user
        self.updated_at = frappe.utils.now()
