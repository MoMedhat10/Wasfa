import { z } from "zod";

import { PasswordFormSchema, signUpSchema, loginSchema, EmailFormSchema } from "../schemas";

export type SignUpFormInputs = z.infer<typeof signUpSchema>;

export type LoginFormInputs = z.infer<typeof loginSchema>;

export type EmailFormSchemaType = z.infer<typeof EmailFormSchema>;

export type PasswordFormSchemaType = z.infer<typeof PasswordFormSchema>;
