import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-ivory px-5 py-10 sm:px-10">
      <div className="absolute right-5 top-5 sm:right-10 sm:top-8">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-lg">
        <div className="mb-8">
          <Brand tone="dark" href="/login" />
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-moss">Student access</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-forest">Create your account</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Student accounts can report campus issues, track their progress and use Lost &amp; Found.
          Administrator and maintenance accounts are provisioned separately by campus operations.
        </p>

        <div className="mt-8 border border-line bg-paper p-5 sm:p-6">
          <RegisterForm />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center gap-2 font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to sign in
          </Link>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            Student role only
          </span>
        </div>
      </div>
    </div>
  );
}
