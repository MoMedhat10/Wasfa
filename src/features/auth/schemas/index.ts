import { z } from "zod";

/**
 * Password rules shared by the zod schemas, the "?" rules hint and the live error line.
 * The symbol set matches what the backend accepts (Wasfa-backend/src/models/user.ts).
 */
export const passwordRules = [
    { label: "8+ characters", hint: "Use at least 8 characters", message: "Password must be at least 8 characters", test: (v: string) => v.length >= 8 },
    { label: "An uppercase letter", hint: "Add an uppercase letter", message: "Password must contain at least one uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
    { label: "A lowercase letter", hint: "Add a lowercase letter", message: "Password must contain at least one lowercase letter", test: (v: string) => /[a-z]/.test(v) },
    { label: "A number", hint: "Add a number", message: "Password must contain at least one number", test: (v: string) => /[0-9]/.test(v) },
    { label: "A symbol (@$!%*?&)", hint: "Add a symbol (@$!%*?&)", message: "Password must include one of these symbols: @ $ ! % * ? &", test: (v: string) => /[@$!%*?&]/.test(v) },
] as const;

/** How many password rules `value` satisfies (0–5). Drives the bowl on sign up / reset. */
export const passwordScore = (value: string) => passwordRules.filter((r) => r.test(value)).length;

/** The single message to show under a password input while typing, or null when it's valid. */
export const firstUnmetHint = (value: string): string | null => {
    if (/\s/.test(value)) return "Remove spaces";
    return passwordRules.find((r) => !r.test(value))?.hint ?? null;
};

const passwordField = passwordRules.reduce(
    (schema, rule) => schema.refine(rule.test, { message: rule.message }),
    z.string().regex(/^\S*$/, { message: "Password cannot contain spaces" }),
);

const confirmPasswordField = z.string().min(1, { message: "Confirm your password" });

const passwordsMatch = {
    message: "Passwords do not match",
    path: ["confirmPassword"],
};

export const signUpSchema = z.object({
    username: z.string().trim()
        .min(2, { message: "Username must be at least 2 characters" })
        .max(20, { message: "Username must be at most 20 characters" })
        .regex(/^\S*$/, { message: "Username cannot contain spaces" }),
    email: z.string().trim().min(1, { message: "Email is required" }).email("Enter a valid email address"),
    password: passwordField,
    confirmPassword: confirmPasswordField,
    agreedToTerms: z.boolean().refine((val) => val === true, {
        message: "You must agree to the Terms of Service and Privacy Policy",
    }),
}).refine((data) => data.password === data.confirmPassword, passwordsMatch);

export const loginSchema = z.object({
    email: z.string().trim().min(1, { message: "Email is required" }).email("Enter a valid email address"),
    password: z.string().min(1, { message: "Password is required" }),
    rememberMe: z.boolean().optional(),
});

export const EmailFormSchema = z.object({
    email: z.string().trim().min(1, { message: "Email is required" }).email("Enter a valid email address"),
});

export const PasswordFormSchema = z.object({
    password: passwordField,
    confirmPassword: confirmPasswordField,
}).refine((data) => data.password === data.confirmPassword, passwordsMatch);

/** Simple email check used to drive the scene before the form is submitted. */
export const isEmailLike = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
