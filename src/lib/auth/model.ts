import { z } from "zod";

export const authSessionSchema = z.object({
  sid: z.string().min(8),
  user: z.string().email(),
  fullName: z.string().min(1),
  issuedAt: z.string().datetime(),
});

export type AuthSession = z.infer<typeof authSessionSchema>;

export type CurrentUser = {
  email: string;
  fullNameFa: string;
  roles: string[];
  department?: string | null;
  modules: Array<{
    code: string;
    labelFa: string;
    href: string;
    canRead: boolean;
  }>;
  source: "session" | "erpnext" | "fixture";
};
