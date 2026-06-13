import "server-only";
import { readAuthSession } from "@/lib/auth/session-cookie";
import { createFrappeClient } from "@/lib/frappe/client";
import type { LinkFieldOption } from "@/components/ui/link-field-input";
import type { FrappeFilter } from "@/lib/frappe/types";

type LinkOptionsRequest = {
  doctype: string;
  labelField?: string;
  filters?: FrappeFilter[];
  limit?: number;
  orderBy?: string;
};

export async function getLinkFieldOptionsMap<T extends Record<string, LinkOptionsRequest>>(requests: T) {
  const entries = await Promise.all(
    Object.entries(requests).map(async ([key, request]) => [key, await getLinkFieldOptions(request)] as const),
  );

  return Object.fromEntries(entries) as Record<keyof T, LinkFieldOption[]>;
}

async function getLinkFieldOptions({
  doctype,
  labelField,
  filters,
  limit = 25,
  orderBy = "name asc",
}: LinkOptionsRequest) {
  try {
    const session = await readAuthSession();
    const client = createFrappeClient({ sessionId: session?.sid, requireSession: true });
    const fields = labelField ? ["name", labelField] : ["name"];
    const rows = await client.listDocuments<Record<string, unknown>>(doctype, {
      fields,
      filters,
      orderBy,
      limitPageLength: limit,
    });

    return rows.flatMap((row) => {
      if (typeof row.name !== "string" || !row.name) {
        return [];
      }

      const linkedLabel = labelField && typeof row[labelField] === "string" ? row[labelField] : "";
      const label = linkedLabel && linkedLabel !== row.name ? `${row.name} - ${linkedLabel}` : row.name;

      return [{ value: row.name, label }];
    });
  } catch {
    // QA-037: link suggestions improve forms, but unreadable lookup doctypes must not block the form itself.
    return [];
  }
}
