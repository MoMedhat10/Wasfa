import { useRef } from "react";
import useDocumentMeta from "@/common/hooks/useDocumentMeta";
import { Link } from "react-router-dom";
import { useAuthScene, useSceneControls } from "../context/AuthSceneContext";
import { useStaggerIn } from "../hooks/useStaggerIn";
import { useEmailVerification } from "../hooks/useEmailVerification";
import AuthHeading from "../components/ui/AuthHeading";
import AuthButton, { buttonClasses } from "../components/ui/AuthButton";
import TextLink from "../components/ui/TextLink";
import FormError from "../components/ui/FormError";

export default function EmailConfirmation() {
    useDocumentMeta({ title: "Confirm your email" });
    const containerRef = useRef<HTMLDivElement>(null);
    const { hop } = useSceneControls();
    const { step, resend, resent, resendError, isResending, cooldown } = useEmailVerification({ onResent: hop });

    useAuthScene({
        filled: step === "checking" ? 3 : step === "verified" ? 5 : 0,
        simmer: step === "checking" ? 2 : 0,
        caption: step === "checking" ? "Nearly ready." : step === "verified" ? "Let’s cook." : "That one went cold.",
        celebrate: step === "verified",
    });
    useStaggerIn(containerRef, step);

    return (
        <div ref={containerRef}>
            {step === "checking" && (
                <div className="flex flex-col gap-2.5" role="status">
                    <AuthHeading eyebrow="Confirming" title="Checking your link…">This only takes a moment.</AuthHeading>
                </div>
            )}

            {step === "verified" && (
                <div className="flex flex-col gap-6" role="status">
                    <AuthHeading eyebrow="Email confirmed" tone="success" title="You're in.">
                        Your account is active. Sign in to start cooking.
                    </AuthHeading>
                    <div data-in>
                        <Link to="/login" className={buttonClasses("primary")}>Sign in</Link>
                    </div>
                </div>
            )}

            {step === "invalid" && (
                <div className="flex flex-col gap-6">
                    <AuthHeading eyebrow="Link expired" tone="danger" title="This link has expired">
                        Confirmation links only work once. If you've already confirmed, just sign in. Otherwise we can send you a fresh one.
                    </AuthHeading>
                    <div data-in className="flex flex-col gap-3.5">
                        <FormError message={resendError} />
                        {resent && (
                            <p role="status" className="m-0 text-sm text-success">New link sent. Check your inbox.</p>
                        )}
                        <AuthButton
                            variant="outline"
                            onClick={resend}
                            waiting={cooldown.active}
                            loading={isResending}
                            loadingText="Sending…"
                        >
                            {cooldown.active ? `Resend in ${cooldown.label}` : "Send a new confirmation email"}
                        </AuthButton>
                        <TextLink to="/login" tone="muted" className="self-center">Back to sign in</TextLink>
                    </div>
                </div>
            )}
        </div>
    );
}
