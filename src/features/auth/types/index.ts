import { z } from "zod";

import { PasswordFormSchema, signUpSchema, loginSchema, EmailFormSchema } from "../schemas";

export type SignUpFormInputs = z.infer<typeof signUpSchema>;

export type LoginFormInputs = z.infer<typeof loginSchema>;

export type EmailFormSchemaType = z.infer<typeof EmailFormSchema>;

export type PasswordFormSchemaType = z.infer<typeof PasswordFormSchema>;


export interface LoginResponse {
    token: string;
    message: string;
    isAdmin: boolean;
    isBanned: boolean;
}

export interface GoogleLoginResponse extends LoginResponse {
    /** True when this sign-in created the account. */
    isNewUser: boolean;
}

export type LoginStep = "form" | "welcome";
export type SignUpStep = "form" | "inbox" | "welcome";
export type ForgotPasswordStep = "form" | "sent";
export type ResetPasswordStep = "validating" | "form" | "done" | "invalid";
export type EmailVerificationStep = "checking" | "verified" | "invalid";
