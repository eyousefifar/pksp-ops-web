import { z } from "zod";
import { buildModuleAccess } from "@/domains/platform/permissions";
import type { CurrentUser } from "@/lib/auth/model";

const frappeProfileSchema = z.object({
  email: z.string().email(),
  full_name: z.string().min(1),
  roles: z.array(z.string()).default([]),
  department: z.string().nullable().optional(),
  modules: z
    .array(
      z.object({
        code: z.string(),
        label_fa: z.string(),
        href: z.string(),
        can_read: z.boolean(),
      }),
    )
    .optional(),
});

export function parseCurrentProfile(value: unknown): CurrentUser {
  const profile = frappeProfileSchema.parse(value);

  return {
    email: profile.email,
    fullNameFa: profile.full_name,
    roles: profile.roles,
    department: profile.department ?? null,
    modules:
      profile.modules?.map((module) => ({
        code: module.code,
        labelFa: module.label_fa,
        href: module.href,
        canRead: module.can_read,
      })) ?? buildModuleAccess(profile.roles),
    source: "erpnext",
  };
}
