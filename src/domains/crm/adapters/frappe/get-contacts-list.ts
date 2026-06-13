import "server-only";
import { createFrappeClient } from "@/lib/frappe/client";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { getListOrderBy } from "@/lib/list-sorting";
import type { FrappeFilter } from "@/lib/frappe/types";
import type { Contact } from "../../model";

export interface GetContactsListOptions {
  linkDoctype?: string;
  linkName?: string;
  companyName?: string;
  search?: string;
  limit?: number;
  offset?: number;
  sort?: string;
}

const contactSortOrders = {
  modified_desc: "modified desc",
  modified_asc: "modified asc",
  first_name_asc: "first_name asc",
  last_name_asc: "last_name asc",
  company_name_asc: "company_name asc",
} as const;

const contactListFields = [
  "name",
  "first_name",
  "last_name",
  "email_id",
  "phone",
  "mobile_no",
  "company_name",
  "is_primary_contact",
  "modified",
];

type DynamicLinkRow = {
  parent?: string;
};

export async function getContactsList(options: GetContactsListOptions = {}) {
  const session = await readAuthSession();
  const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });

  const filters: FrappeFilter[] = [];
  if (options.search) filters.push(["first_name", "like", `%${options.search}%`]);

  if (options.linkDoctype && options.linkName) {
    const customerCompanyNames = options.linkDoctype === "Customer"
      ? Array.from(new Set([options.linkName, options.companyName].filter(Boolean) as string[]))
      : [];
    const linkedNames = await getLinkedContactNames(customerCompanyNames.length > 0);
    const pageLength = (options.limit ?? 20) + (options.offset ?? 0);
    const linkedContactsPromise = linkedNames.length > 0
      ? listContacts([...filters, ["name", "in", linkedNames]], pageLength)
      : Promise.resolve([] as Contact[]);
    const companyContactsPromise = customerCompanyNames.length > 0
      ? listContacts([...filters, ["company_name", "in", customerCompanyNames]], pageLength)
      : Promise.resolve([] as Contact[]);
    const [linkedContacts, companyContacts] = await Promise.all([
      linkedContactsPromise,
      companyContactsPromise,
    ]);

    // QA-018: ERPNext may store the Customer relation in either Dynamic Link rows or company_name.
    return mergeContacts(linkedContacts, companyContacts).slice(options.offset ?? 0, (options.offset ?? 0) + (options.limit ?? 20));
  }

  return client.listDocuments<Contact>("Contact", {
    fields: contactListFields,
    filters: filters.length > 0 ? filters : undefined,
    orderBy: getListOrderBy(options.sort, contactSortOrders, "modified_desc"),
    limitStart: options.offset ?? 0,
    limitPageLength: options.limit ?? 20,
  });

  function listContacts(contactFilters: FrappeFilter[], limitPageLength: number) {
    return client.listDocuments<Contact>("Contact", {
      fields: contactListFields,
      filters: contactFilters,
      orderBy: getListOrderBy(options.sort, contactSortOrders, "modified_desc"),
      limitPageLength,
    });
  }

  async function getLinkedContactNames(hasCompanyFallback: boolean) {
    try {
      const linkedRows = await client.listDocuments<DynamicLinkRow>("Dynamic Link", {
        fields: ["parent"],
        filters: [
          ["parenttype", "=", "Contact"],
          ["link_doctype", "=", options.linkDoctype ?? ""],
          ["link_name", "=", options.linkName ?? ""],
        ],
        limitPageLength: 100,
      });
      return Array.from(new Set(linkedRows.map((row) => row.parent).filter(Boolean) as string[]));
    } catch (error) {
      if (!hasCompanyFallback) {
        throw error;
      }
      // QA-018: CRM users can still view Customer contacts when Dynamic Link is not list-readable.
      return [];
    }
  }
}

function mergeContacts(...groups: Contact[][]) {
  const contactsByName = new Map<string, Contact>();
  for (const contact of groups.flat()) {
    contactsByName.set(contact.name, contact);
  }
  return Array.from(contactsByName.values()).sort((a, b) => b.modified.localeCompare(a.modified));
}
