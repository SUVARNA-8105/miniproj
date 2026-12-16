"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { z } from "zod";

import { demoAccounts, demoLoginEnabled } from "@/lib/demo-accounts";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { clearSession, createSession } from "@/lib/session";

const credentials = z.object({
  identifier: z.string().trim().min(1, "Enter your username or email.").max(200),
  password: z.string().min(1, "Enter your password.").max(200),
});

export type LoginState = { error?: string; identifier?: string };

// Compared against when no account matches so unknown usernames take as long as wrong passwords.
// shortcut: fixed dummy hash; upgrade to a per-deploy random hash if timing analysis matters.
const DUMMY_HASH = `scrypt$${"0".repeat(32)}$${"0".repeat(128)}`;

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const rawIdentifier = String(formData.get("identifier") ?? "").trim();
  const parsed = credentials.safeParse({
    identifier: rawIdentifier,
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter your username or email and password.", identifier: rawIdentifier };
  }

  const identifier = parsed.data.identifier.toLowerCase();
  const isEmail = identifier.includes("@");
  const user = await prisma.user.findUnique({
    where: isEmail ? { email: identifier } : { username: identifier },
    select: { id: true, isActive: true, passwordHash: true },
  });

  if (!user) verifyPassword(parsed.data.password, DUMMY_HASH);
  const valid = Boolean(user && user.isActive && verifyPassword(parsed.data.password, user.passwordHash));
  if (!valid) {
    return { error: "Incorrect username/email or password.", identifier: rawIdentifier };
  }

  await createSession(user!.id);
  redirect("/dashboard");
}

const registration = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(80, "Keep your name under 80 characters."),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9][a-z0-9._-]{2,29}$/,
        "Use 3–30 characters: lowercase letters, numbers, dots, dashes or underscores.",
      ),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(200, "Keep the email under 200 characters.")
      .email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(200, "Keep the password under 200 characters.")
      .regex(/[A-Za-z]/, "Include at least one letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type RegisterState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: { name?: string; username?: string; email?: string };
};

export async function registerAction(_state: RegisterState, formData: FormData): Promise<RegisterState> {
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    username: String(formData.get("username") ?? "").trim().toLowerCase(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
  };
  const parsed = registration.safeParse({
    ...values,
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      error: parsed.error.issues[0]?.message ?? "Check the highlighted fields.",
      fieldErrors,
      values,
    };
  }

  const input = parsed.data;
  const [existingUsername, existingEmail] = await Promise.all([
    prisma.user.findUnique({ where: { username: input.username }, select: { id: true } }),
    prisma.user.findUnique({ where: { email: input.email }, select: { id: true } }),
  ]);
  const conflicts: Record<string, string> = {};
  if (existingUsername) conflicts.username = "That username is already taken.";
  if (existingEmail) conflicts.email = "An account with this email already exists.";
  if (Object.keys(conflicts).length > 0) {
    return {
      error: "An account already uses those details. Try signing in instead.",
      fieldErrors: conflicts,
      values,
    };
  }

  let created: { id: string };
  try {
    // Public registration always creates a STUDENT; role is never read from the form.
    created = await prisma.user.create({
      data: {
        name: input.name,
        username: input.username,
        email: input.email,
        passwordHash: hashPassword(input.password),
        role: "STUDENT",
      },
      select: { id: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const target = Array.isArray(error.meta?.target) ? error.meta.target.join(",") : String(error.meta?.target ?? "");
      return {
        error: "An account already uses those details. Try signing in instead.",
        fieldErrors: target.includes("username")
          ? { username: "That username is already taken." }
          : { email: "An account with this email already exists." },
        values,
      };
    }
    console.error("registerAction failed", error);
    return { error: "The account could not be created. Please try again.", values };
  }

  await createSession(created.id);
  redirect("/dashboard");
}

export async function demoLoginAction(formData: FormData) {
  if (!demoLoginEnabled()) redirect("/login?error=demo-unavailable");

  const email = String(formData.get("email") ?? "");
  const role = String(formData.get("role") ?? "");
  // Email selects a specific demo account; role keeps the sidebar switch working.
  // Only allowlisted demo emails are accepted — never an arbitrary address.
  const account = email
    ? demoAccounts.find((candidate) => candidate.email === email)
    : demoAccounts.find((candidate) => candidate.role === role);
  if (!account) redirect("/login?error=demo-unavailable");

  const user = await prisma.user.findUnique({
    where: { email: account.email },
    select: { id: true, isActive: true },
  });
  if (!user || !user.isActive) redirect("/login?error=demo-unavailable");

  await createSession(user.id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}
