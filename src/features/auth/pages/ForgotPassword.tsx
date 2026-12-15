import { useRef } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { isEmailLike } from "../schemas";
import { useAuthScene, useSceneControls } from "../context/AuthSceneContext";
import { useShake, useStaggerIn } from "../hooks/useStaggerIn";
import { useForgotPassword } from "../hooks/useForgotPassword";
import AuthHeading from "../components/ui/AuthHeading";
import TextField from "../components/ui/TextField";
import AuthButton from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";

export default function ForgotPassword() {
    useDocumentMeta({ title: "Reset your password" });
    const containerRef = useRef<HTMLDivElement>(null);
    const shake = useShake(containerRef);
    const { hop } = useSceneControls();
    const {
        step, email, sentTo, serverError,
        register, errors, isSubmitting, onSubmit,
        resend, isResending, cooldown, showForm,
    } = useForgotPassword({ onFailure: shake, onResent: hop });

    useAuthScene({
        filled: step === "sent" ? 2 : isEmailLike(email) ? 1 : 0,
        simmer: step === "sent" ? 1 : 0,
        caption: step === "sent" ? "Simmering…" : "Happens to every cook.",
    });
    useStaggerIn(containerRef, step);

    return (
        <div ref={containerRef}>
            {step === "form" && (
                <form noValidate onSubmit={onSubmit} className="flex flex-col gap-[26px]">
                    <div data-in className="self-start">
                        <TextLink to="/login" tone="muted">← Back to sign in</TextLink>
                    </div>
                    <AuthHeading title="Reset your password">
                        Enter the email you signed up with and we'll send you a link to choose a new one.
                    </AuthHeading>
                    <div data-in data-fields>
                        <TextField
                            label="Email"
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            error={errors.email?.message}
                            {...register("email")}
                        />
                    </div>
                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={serverError} />
                        <AuthButton type="submit" loading={isSubmitting} loadingText="Sending…">Send reset link</AuthButton>
                    </div>
                </form>
            )}

            {step === "sent" && (
                <div className="flex flex-col gap-6" role="status">
                    <AuthHeading eyebrow="Link sent" title="Check your inbox">
                        If an account exists for <b className="font-medium text-ink">{sentTo}</b>, a reset link is on its way.
                    </AuthHeading>
                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={serverError} />
                        <AuthButton
                            variant="outline"
                            onClick={resend}
                            waiting={cooldown.active}
                            loading={isResending}
                            loadingText="Sending…"
                        >
                            {cooldown.active ? `Resend in ${cooldown.label}` : "Resend email"}
                        </AuthButton>
                        <p className="m-0 text-sm text-ink-muted">
                            <TextLink onClick={showForm}>Use a different email</TextLink>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
