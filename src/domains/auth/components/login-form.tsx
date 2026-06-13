"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { loginAction } from "@/domains/auth/usecases/login-action";
import type { LoginActionState } from "@/domains/auth/model";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fa } from "@/i18n/fa";

type LoginFormProps = {
  nextPath: string;
  disabledReasonFa?: string;
};

const initialState: LoginActionState = {
  status: "idle",
};

export function LoginForm({ nextPath, disabledReasonFa }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const isDisabled = Boolean(disabledReasonFa) || isPending;

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="next" value={nextPath} />
      <Input
        label={fa.fields.email}
        name="usr"
        type="email"
        autoComplete="username"
        placeholder="user@example.com"
        disabled={isDisabled}
        required
      />
      <Input
        label={fa.fields.password}
        name="pwd"
        type="password"
        autoComplete="current-password"
        disabled={isDisabled}
        required
      />
      {disabledReasonFa ? <p className="text-sm text-danger">{disabledReasonFa}</p> : null}
      {state.status === "error" && state.messageFa ? <p className="text-sm text-danger">{state.messageFa}</p> : null}
      <Button type="submit" variant="primary" disabled={isDisabled}>
        <LogIn size={16} />
        {isPending ? fa.states.loading : fa.actions.login}
      </Button>
    </form>
  );
}
