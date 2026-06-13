import { z } from "zod";

export const loginFormSchema = z.object({
  usr: z.string().trim().email("ایمیل معتبر وارد کنید."),
  pwd: z.string().min(1, "رمز عبور را وارد کنید."),
  next: z.string().default("/"),
});

export type LoginFormInput = z.infer<typeof loginFormSchema>;

export type LoginActionState = {
  status: "idle" | "error";
  messageFa?: string;
};
