"use client";

import { useActionState } from "react";
import { requestPasswordReset, setPassword, signIn } from "./actions";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/features/portfolio/validation";

const initialState: FormState = {};

export function LoginForm() {
  const [state, action] = useActionState(signIn, initialState);
  return <form action={action} className="space-y-5">
    <label>Email<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
    <label>WEALTHOS password<input name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
    <FormFeedback state={state} /><SubmitButton>Sign in securely</SubmitButton>
  </form>;
}

export function PasswordResetForm() {
  const [state, action] = useActionState(requestPasswordReset, initialState);
  return <form action={action} className="space-y-4">
    <label>Account email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    <FormFeedback state={state} /><SubmitButton variant="outline">Send password reset link</SubmitButton>
  </form>;
}

export function SetPasswordForm() {
  const [state, action] = useActionState(setPassword, initialState);
  return <form action={action} className="space-y-4">
    <label>New WEALTHOS password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
    <label>Confirm password<input name="confirmation" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
    <FormFeedback state={state} /><SubmitButton>Set password</SubmitButton>
  </form>;
}
