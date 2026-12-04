import { useId, useState } from "react";
import { UseFormRegisterReturn } from "react-hook-form";
import { firstUnmetHint, passwordRules } from "../../schemas";
import PasswordField from "./PasswordField";
import PasswordRulesHint from "./PasswordRulesHint";

interface NewPasswordFieldsProps {
    /** `register("password")` */
    passwordProps: UseFormRegisterReturn;
    /** `register("confirmPassword")` */
    confirmProps: UseFormRegisterReturn;
    /** Watched values, so the messages update while typing. */
    password: string;
    confirm: string;
    /** zod errors — shown only when the field is still empty (after a submit). */
    passwordError?: string;
    confirmError?: string;
    passwordLabel?: string;
    passwordPlaceholder?: string;
}

/**
 * Password + confirm password, sharing one Show/Hide state. The rules live in a
 * "?" hint next to the label; under each input there's at most one message.
 * Used by Sign up and Reset password.
 */
export default function NewPasswordFields({
    passwordProps,
    confirmProps,
    password,
    confirm,
    passwordError,
    confirmError,
    passwordLabel = "Password",
    passwordPlaceholder = "Create a password",
}: NewPasswordFieldsProps) {
    const [shown, setShown] = useState(false);
    const toggle = () => setShown((s) => !s);
    const rulesId = useId();

    const passwordMessage = password ? firstUnmetHint(password) ?? undefined : passwordError;
    const confirmMessage = confirm
        ? (confirm !== password ? "Passwords don't match" : undefined)
        : confirmError;

    return (
        <>
            <span id={rulesId} className="sr-only">
                Password needs: {passwordRules.map((r) => r.label).join(", ")}.
            </span>
            <PasswordField
                label={passwordLabel}
                labelHint={<PasswordRulesHint value={password} />}
                placeholder={passwordPlaceholder}
                autoComplete="new-password"
                shown={shown}
                onToggleShown={toggle}
                error={passwordMessage}
                aria-describedby={rulesId}
                {...passwordProps}
            />
            <PasswordField
                label="Confirm password"
                placeholder="Type it again"
                autoComplete="new-password"
                shown={shown}
                onToggleShown={toggle}
                error={confirmMessage}
                {...confirmProps}
            />
        </>
    );
}
