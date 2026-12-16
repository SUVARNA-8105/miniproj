"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { AtSign, LockKeyhole, Mail, UserRound } from "lucide-react";

import { registerAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

const inputClass =
  "h-11 w-full rounded-[4px] border border-line bg-paper pl-9 pr-3 text-sm text-forest outline-none placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30 aria-invalid:border-alert/60";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-[11px] font-medium text-[#963a33]">
      {message}
    </p>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Creating account…" : "Create student account"}
    </Button>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, {});
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", confirmPassword: "" });
  const errors = state.fieldErrors ?? {};

  function update(field: keyof typeof form) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error ? (
        <p id="register-error" role="alert" tabIndex={-1} className="rounded-[4px] border border-alert/40 bg-alert/10 px-3 py-2 text-xs text-[#963a33]">
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="name" className={labelClass}>
          Full name
        </label>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" aria-hidden />
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            value={form.name}
            onChange={update("name")}
            placeholder="e.g. Ananya Verma"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={inputClass}
          />
        </div>
        <FieldError id="name-error" message={errors.name} />
      </div>

      <div>
        <label htmlFor="username" className={labelClass}>
          Username
        </label>
        <div className="relative">
          <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" aria-hidden />
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            minLength={3}
            maxLength={30}
            value={form.username}
            onChange={update("username")}
            placeholder="e.g. ananya.verma"
            aria-invalid={Boolean(errors.username)}
            aria-describedby={errors.username ? "username-error" : "username-hint"}
            className={inputClass}
          />
        </div>
        {errors.username ? (
          <FieldError id="username-error" message={errors.username} />
        ) : (
          <p id="username-hint" className="mt-1 text-[11px] text-ink-soft">
            3–30 characters. You can sign in with this or your email.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="register-email" className={labelClass}>
          Email address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" aria-hidden />
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
            value={form.email}
            onChange={update("email")}
            placeholder="you@campus.edu"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className={inputClass}
          />
        </div>
        <FieldError id="register-email-error" message={errors.email} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="register-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" aria-hidden />
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={200}
              value={form.password}
              onChange={update("password")}
              placeholder="8+ chars, letter & number"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "register-password-error" : "register-password-hint"}
              className={inputClass}
            />
          </div>
          {errors.password ? (
            <FieldError id="register-password-error" message={errors.password} />
          ) : (
            <p id="register-password-hint" className="mt-1 text-[11px] text-ink-soft">
              At least 8 characters, with a letter and a number.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="confirm-password" className={labelClass}>
            Confirm password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" aria-hidden />
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              maxLength={200}
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
              placeholder="Repeat your password"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? "confirm-password-error" : undefined}
              className={inputClass}
            />
          </div>
          <FieldError id="confirm-password-error" message={errors.confirmPassword} />
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
