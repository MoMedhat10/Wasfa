import { useRef } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { Link } from "react-router-dom";
import { passwordScore } from "../schemas";
import { useAuthScene } from "../context/AuthSceneContext";
import { useShake, useStaggerIn } from "../hooks/useStaggerIn";
import { useResetPassword } from "../hooks/useResetPassword";
import AuthHeading from "../components/ui/AuthHeading";
import NewPasswordFields from "../components/ui/NewPasswordFields";
import AuthButton, { buttonClasses } from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";

export default function ResetPassword() {
    useDocumentMeta({ title: "Choose a new password" });
    const containerRef = useRef<HTMLDivElement>(null);
    const shake = useShake(containerRef);
    const {
        step, password, confirm, serverError,
        register, errors, isSubmitting, onSubmit,
    } = useResetPassword({ onFailure: shake });

    useAuthScene({
        filled: step === "done" ? 5 : step === "form" ? passwordScore(password) : 0,
        order: [0, 1, 2, 3, 4],
        caption:
            step === "done" ? "Back in the kitchen."
                : step === "invalid" ? "That one went cold."
                    : "Fresh start.",
        celebrate: step === "done",
    });
    useStaggerIn(containerRef, step);

    return (
        <div ref={containerRef}>
            {step === "validating" && (
                <div className="flex flex-col gap-2.5" role="status">
                    <AuthHeading eyebrow="Password reset" title="Checking your link…">This only takes a moment.</AuthHeading>
                </div>
            )}

            {step === "form" && (
                <form noValidate onSubmit={onSubmit} className="flex flex-col gap-[26px]">
                    <AuthHeading title="Choose a new password">
                        Pick something you haven't used on Wasfa before.
                    </AuthHeading>
                    <div data-in data-fields className="flex flex-col gap-4">
                        <NewPasswordFields
                            passwordProps={register("password")}
                            confirmProps={register("confirmPassword")}
                            password={password}
                            confirm={confirm}
                            passwordError={errors.password?.message}
                            confirmError={errors.confirmPassword?.message}
                            passwordLabel="New password"
                            passwordPlaceholder="New password"
                        />
                    </div>
                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={serverError} />
                        <AuthButton type="submit" loading={isSubmitting} loadingText="Saving…">
                            Save password
                        </AuthButton>
                    </div>
                </form>
            )}

            {step === "done" && (
                <div className="flex flex-col gap-6" role="status">
                    <AuthHeading eyebrow="All set" tone="success" title="Password updated.">
                        Sign in with your new password.
                    </AuthHeading>
                    <div data-in>
                        <Link to="/login" className={buttonClasses("primary")}>Sign in</Link>
                    </div>
                </div>
            )}

            {step === "invalid" && (
                <div className="flex flex-col gap-6">
                    <AuthHeading eyebrow="Link expired" tone="danger" title="This link has expired">
                        Reset links only work once. Request a new one and use it straight away.
                    </AuthHeading>
                    <div data-in className="flex flex-col gap-3.5">
                        <Link to="/auth/forgot-password" className={buttonClasses("primary")}>Send a new link</Link>
                        <TextLink to="/login" tone="muted" className="self-center">Back to sign in</TextLink>
                    </div>
                </div>
            )}
        </div>
    );
}
