"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AtSign, LockKeyhole, UserRound } from "lucide-react";

import { registerAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

const inputClass =
  "h-11 w-full rounded-[14px] border border-line bg-paper pl-9 pr-3 text-sm text-forest outline-none placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-moss";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Creating account…" : "Create student account"}
    </Button>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="cp-rise mt-1 text-[11px] font-medium text-alert">{message}</p>;
}

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <p role="alert" className="cp-rise rounded-[14px] border border-alert/40 bg-alert/10 px-3 py-2 text-xs text-alert">
          {state.error}
        </p>
      ) : null}
      <div>
        <label htmlFor="name" className={labelClass}>
          Full name
        </label>
        <div className="relative">
          <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input id="name" name="name" type="text" autoComplete="name" required placeholder="Aarav Sharma" className={inputClass} aria-invalid={Boolean(errors.name)} />
        </div>
        <FieldError message={errors.name} />
      </div>
      <div>
        <label htmlFor="username" className={labelClass}>
          Username
        </label>
        <div className="relative">
          <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input id="username" name="username" type="text" autoComplete="username" required minLength={3} maxLength={30} placeholder="aarav.sharma" className={inputClass} aria-invalid={Boolean(errors.username)} />
        </div>
        <FieldError message={errors.username} />
      </div>
      <div>
        <label htmlFor="register-email" className={labelClass}>
          Email address
        </label>
        <div className="relative">
          <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input id="register-email" name="email" type="email" autoComplete="email" required placeholder="you@campus.edu" className={inputClass} aria-invalid={Boolean(errors.email)} />
        </div>
        <FieldError message={errors.email} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="register-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
            <input id="register-password" name="password" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" className={inputClass} aria-invalid={Boolean(errors.password)} />
          </div>
          <FieldError message={errors.password} />
        </div>
        <div>
          <label htmlFor="confirm-password" className={labelClass}>
            Confirm password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
            <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required placeholder="Repeat password" className={inputClass} aria-invalid={Boolean(errors.confirmPassword)} />
          </div>
          <FieldError message={errors.confirmPassword} />
        </div>
      </div>
      <p className="text-[11px] leading-relaxed text-ink-soft">
        New accounts are student accounts. Administrator and maintenance access is provisioned separately.
      </p>
      <SubmitButton />
      <p className="text-center text-[12px] text-ink-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest">
          Sign in
        </Link>
      </p>
    </form>
  );
}
